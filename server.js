import cors from 'cors'
import express from 'express'
import { toyService } from './api/toy/toy.service.js'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

import { loggerService } from './services/logger.service.js'
loggerService.info('server.js loaded...')

const app = express()
// Express Config:
app.use(express.static('public'))
app.use(express.json())
app.set('query parser', 'extended')


// App Configuration
if (process.env.NODE_ENV === 'production') {
    // Express serve static files on production environment
    app.use(express.static(path.resolve(__dirname, 'public')))
    console.log('__dirname: ', __dirname)
} else {
    // Configuring CORS
    // Make sure origin contains the url 
    // your frontend dev-server is running on
    const corsOptions = {
        origin: [
            'http://127.0.0.1:5173', 
            'http://localhost:5173',
            'http://127.0.0.1:3000', 
            'http://localhost:3000',
        ],
        credentials: true
    }
    app.use(cors(corsOptions))
}

import { toyRoutes} from './api/toy/toy.routes.js'
import { authRoutes } from './api/auth/auth.routes.js'
import { userRoutes } from './api/user/user.routes.js'

// routes
app.use('/api/toy', toyRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)

// Make every unmatched server-side-route fall back to index.html
// So when requesting http://localhost:3030/index.html/toy/123 it will still respond with
// our SPA (single page app) (the index.html file) and allow vue-router to take it from there


// REST API for Toys
// app.get('/api/toy', (req, res) => {
//     const { txt, inStock, labels, sortBy } = req.query

//     const filterBy = {
//         txt: txt || '',
//         inStock: inStock || null,
//         labels: labels || [],
//         sortBy: sortBy || { sortType: '', sortDir: 1 },
//     }

//     toyService
//         .query(filterBy)
//         .then((toys) => res.send(toys))
//         .catch((err) => {
//             loggerService.error('Cannot get toys', err)
//             res.status(400).send('Cannot get toys')
//         })
// })

// Fallback
app.get('/*all', (req, res) => {
    res.sendFile(path.resolve('public/index.html'))
})

// Listen will always be the last line in our server!
const port = process.env.PORT || 3030
app.listen(port, () => {
    loggerService.info(`Server is running on port: ${port}`)
})




