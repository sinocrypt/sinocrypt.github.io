
        import path from 'path'

        const DOCS_PATH = path.join(__dirname, 'docs');

        export default {
          entry: path.join(__dirname, 'src', 'index.tsx'),
          getRoutes: async () => {
            return [
            ]
          },
          plugins: [
            'react-static-plugin-typescript',
            'react-static-plugin-styled-components',
            [
              '@sinocrypt/react-static-plugin-aperis-doc-pages',
              {
                sourcePath: DOCS_PATH,
                urlPrefix: '',
                title: "sinocrypt",
                headerBanner: 'header-banner.svg',
                footerBanner: 'footer-banner.svg',
                footerBannerLink: "https://www.sinocrypt.org/",
              }
            ],
            require.resolve('react-static-plugin-reach-router'),
            require.resolve('react-static-plugin-sitemap'),
            [
              'react-static-plugin-file-watch-reload',
              {
                paths: [`${DOCS_PATH}/**/*`],
              },
            ],
          ],
        }
      