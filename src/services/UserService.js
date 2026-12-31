const JWT = require("jsonwebtoken");
const User = require("../models/user");
require("dotenv").config();

const getAccessToken = async (user) => {
  const accessToken = await JWT.sign(user, process.env.GOOGLE_CLIENT_SECRET, {
    expiresIn: "1h",
  });
  return accessToken;
};

const createNewUser = async (userData) => {
  const newUser = await User.findOneAndUpdate({ sub: userData.sub }, userData, {
    upsert: true,
    returnDocument: "after",
  });
  return newUser;
};

const getAllUsers = async () => {
  const users = await User.find();
  return users;
};

const getUserByUsername = async (userName) => {
  const users = await User.find({ userName: userName });
  return users;
};

const deleteUserBySub = async (sub) => {
  return await User.findOneAndDelete({ sub });
};

module.exports = {
  createNewUser,
  getAccessToken,
  getAllUsers,
  getUserByUsername,
  deleteUserBySub,
};
