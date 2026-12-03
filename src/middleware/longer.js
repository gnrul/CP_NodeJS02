function longer(req, res, next) {
    const satrt = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - satrt;
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    });
    next();
}
module.exports = longer;