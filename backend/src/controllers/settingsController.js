
import User from "../models/User.js";

// GET CURRENT USER SETTINGS
export async function getSettings(req, res) {
  try {
    const user = await User.findById(req.user.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    return res.json(user);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to load settings."
    });
  }
}

// UPDATE ACCOUNT AND SHOP INFORMATION
export async function updateSettings(req, res) {
  try {
    const { name, shopName } = req.body;

    if (
      typeof name !== "string" ||
      typeof shopName !== "string" ||
      !name.trim() ||
      !shopName.trim()
    ) {
      return res.status(400).json({
        message: "Name and shop name are required."
      });
    }

    if (name.trim().length > 100 || shopName.trim().length > 100) {
      return res.status(400).json({
        message: "Name and shop name must be 100 characters or fewer."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      {
        $set: {
          name: name.trim(),
          shopName: shopName.trim()
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    return res.json({
      message: "Settings updated successfully.",
      user
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update settings."
    });
  }
}
