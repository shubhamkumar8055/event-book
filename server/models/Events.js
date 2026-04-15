const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    category: String,
    date: { type: Date, required: true },
    location: { type: String, required: true },
    ticketPrice: { type: Number, default: 0 },
    availableSeats: { type: Number, required: true },
    totalSeats: { type: Number, required: true },
    image: String,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
