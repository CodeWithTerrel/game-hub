/*
 Filename:    vite.config.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Configure the vite server to access the JSON server using /api
*/

import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode, isSsrBuild, isPreview }) => {
    return {
        server: {
            proxy: {
                /**
                 * For easier development, proxy the json-server url http://localhost:3000
                 * to the /api path so that fetch requests DO NOT have hardcoded localhost urls
                 */
                '/api': {
                    target: 'http://localhost:3001',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api/, ''),
                },
            },
            allowedHosts: true,
            /**
             * CORS prevents cross scripting attacks but can be annoying during development.
             * Setting server.cors to true allows any website to send requests to your 
             * dev server and download your source code and content. 
             * Recommended to  always use an explicit list of allowed origins.
             */
            cors: true,
        },
    }
})