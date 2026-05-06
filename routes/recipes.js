import express from "express";
import Recipe from "../models/recipe.js";
import auth from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", upload.single("image"), auth, async (req, res) => {
  const imageUrl =
    req.protocol + "://" + req.get("host") + "/uploads/" + req.file.filename;

  try {
    const { title, description, ingredients, instructions } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const recipe = new Recipe({
      title,
      description,
      ingredients,
      instructions,
      imageUrl: imageUrl,
      createdBy: req.user.id,
    });

    await recipe.save();

    res.status(201).json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", upload.single("imageUrl"), auth, async (req, res) => {
  let updateData = {
    title: req.body.title,
     description: req.body.description,
     instructions: req.body.instructions,
     ingredients: req.body.ingredients,
     createdBy: req.body.createdBy
  }

  if (req.file) {
    const imageUrl = req.protocol + "://" + req.get("host") + "/upload/" + req.file.filename;

    updateData.imageUrl = imageUrl;
  }

  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    if (recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const { title, description, ingredients, instructions, imageUrl } =
      req.body;

    recipe.title = title || recipe.title;
    recipe.description = description || recipe.description;
    recipe.ingredients = ingredients || recipe.ingredients;
    recipe.instructions = instructions || recipe.instructions;
    recipe.imageUrl = imageUrl || recipe.imageUrl;

    await recipe.save();

    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    if (recipe.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await recipe.deleteOne();

    res.json({ message: "Recipe deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
