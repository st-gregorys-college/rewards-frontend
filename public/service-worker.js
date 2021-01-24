const CACHE_NAME = 'stgregsrewards';
const CACHE_FILES = [
    '/404.html',
    '/offline.html',
    '/pages/dashboard.html',
    '/pages/administrator.html',
    '/pages/greenstamps.html',
    '/pages/login.html',
    '/pages/rewards.html',
    '/pages/yearcoordinator.html',

    '/assets/css/administration.css',
    '/assets/css/dashboard.css',
    '/assets/css/global.css',
    '/assets/css/greenstamps.css',
    '/assets/css/login.css',
    '/assets/css/rewards.css',
    '/assets/css/yearcoordinator.css',

    '/assets/img/apple-touch-icon.png',
    '/assets/img/background.png',
    '/assets/img/favicon.png',
    '/assets/img/logo.png',
    '/assets/img/microsoft_signin.png',
    '/assets/img/notifications.png',
    '/assets/img/user.png',

    '/assets/js/authentication/auth.js',
    '/assets/js/qr/parse.js',
    '/assets/js/config/configuration.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(cache => cache.addAll(CACHE_FILES))
            .then(self.skipWaiting())
            .catch(() => { })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        self.clients.claim()
    );
});

self.addEventListener('fetch', event => {
    if (!event.request.url.startsWith(self.location.origin)) return;
    
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        }).catch(error => {
            console.log(error);
        })
    );
});