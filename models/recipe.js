import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        ingredients: [{ type: String, trim: true }],
        instructions: { type: String, trim: true },
        imageUrl: { type: String, trim: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);


export default mongoose.model('Recipe', recipeSchema);





