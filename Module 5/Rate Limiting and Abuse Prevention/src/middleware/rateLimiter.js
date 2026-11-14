'use strict';
// middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

// In a multi-instance deployment, configure rate-limit-redis with a shared Redis
// client as the store. The default memory store is local to each process, so a
// load balancer can spread requests across instances and let a client exceed the
// intended limit by receiving a separate counter on each one.
module.exports = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 5,
	standardHeaders: true,
	legacyHeaders: false,
	skipSuccessfulRequests: true,
	handler: (req, res) => {
		const resetTime = req.rateLimit.resetTime;
		const retryAfter = resetTime
			? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
			: 1;

		res.setHeader('Retry-After', retryAfter);
		res.status(429).json({ message: 'Too many requests, please try again later.' });
	}
});
