import fs from 'fs'
import { loggerService } from './logger.service.js'
import { dbService } from '../../services/db.service.js'
import { ObjectId } from 'mongodb'

export const toyService = {
    query,
    getById,
    add,
    remove,
    update,
}

const defaultFilter = {
    txt: '',
    maxPrice: '',
    inStock: false,
    sortBy: { sortType: '', sortDir: 1 },
}

async function query(filterBy = {}) {
    filterBy = { ...defaultFilter, ...filterBy }
    try {
        const { filterCriteria, sortCriteria, skip } = _buildCriteria(filterBy)
        const collection = await dbService.getCollection('toy')
        const totalCount = await collection.countDocuments(filterCriteria)

        let toys = await collection
            .find(filterCriteria)
            .sort(sortCriteria)
            .skip(skip || 0)
            .limit(filterBy.limit || 100)
            .toArray()
        return toys
    } catch (error) {
        loggerService.error('cannot find toys', error)
        throw error
    }
}

async function getById(toyId) {
    try {
        const collection = await dbService.getCollection('toy')
        const toy = await collection.findOne({
            _id: ObjectId.createFromHexString(toyId),
        })
        return toy
    } catch (error) {
        loggerService.error(`while finding toy ${toyId}`, error)
        throw error
    }
}

async function remove(toyId) {
    try {
        const collection = await dbService.getCollection('toy')
        await collection.deleteOne({ _id: ObjectId.createFromHexString(toyId) })
    } catch (error) {
        loggerService.error(`cannot remove toy ${toyId}`, error)
        throw error
    }
}

async function add(toy) {
    try {
        toy.createdAt = Date.now()
        toy.inStock = true
        const collection = await dbService.getCollection('toy')
        await collection.insertOne(toy)
        return toy
    } catch (error) {
        loggerService.error('cannot insert toy', error)
        throw error
    }
}

async function update(toy) {
    try {
        const { name, price, labels } = toy
        const toyToUpdate = {
            name,
            price,
            labels,
        }
        const collection = await dbService.getCollection('toy')
        await collection.updateOne(
            { _id: ObjectId.createFromHexString(toy._id) },
            { $set: toyToUpdate }
        )
        return toy
    } catch (error) {
        loggerService.error(`cannot update toy ${toy._id}`, error)
        throw error
    }
}

function _buildCriteria(filterBy) {
    const filterCriteria = {}

    if (filterBy.txt) {
        filterCriteria.name = { $regex: filterBy.txt, $options: 'i' }
    }
    if (filterBy.inStock) {
        filterCriteria.inStock = JSON.parse(filterBy.inStock)
    }
    // if (filterBy.labels && filterBy.labels.length) {
    //     filterCriteria.labels = { $in: filterBy.labels }
    // }
    const sortCriteria = {}
    const sortBy = filterBy.sortBy

    if (sortBy.sortType) {
        const sortDirection = +sortBy.sortDir
        sortCriteria[sortBy.sortType] = sortDirection
    } else {
        sortCriteria.createdAt = -1
    }
    // const skip =
    //     filterBy.pageIdx !== undefined ? filterBy.pageIdx * PAGE_SIZE : 0
    return { filterCriteria, sortCriteria }
}

// function remove(toyId) {
//     console.log('toyId:', toyId)
//     const idx = toys.findIndex((toy) => toy._id === toyId)
//     if (idx === -1) return Promise.reject('No such toy')

//     toys.splice(idx, 1)
//     return _saveToysToFile()
// }

// function update(toy) {
//     if (toy._id) {
//         const toyToUpdate = toys.find((currToy) => currToy._id === toy._id)
//         toyToUpdate.name = toy.name
//         toyToUpdate.price = toy.price
//         toyToUpdate.labels = toy.labels || []
//     } else {
//         toy._id = _makeId()
//         toy.createdAt = Date.now()
//         toys.push(toy)
//     }
//     return _saveToysToFile().then(() => toy)
// }

function _makeId(length = 5) {
    let text = ''
    const possible =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length))
    }
    return text
}

function _saveToysToFile() {
    return new Promise((resolve, reject) => {
        const toysStr = JSON.stringify(toys, null, 4)
        fs.writeFile('data/toy.json', toysStr, (err) => {
            if (err) {
                return console.log(err)
            }
            resolve()
        })
    })
}
