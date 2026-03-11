var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles')
let userModel = require('../schemas/users')

// CREATE
router.post('/', async function (req, res, next) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    })
    await newRole.save()
    res.send(newRole)
  } catch (error) {
    res.status(400).send(error.message)
  }
})

// READ ALL
router.get('/', async function (req, res, next) {
  try {
    let data = await roleModel.find({
      isDeleted: false
    })
    res.send(data)
  } catch (error) {
    res.status(400).send(error.message)
  }
})

// GET USERS BY ROLE ID
router.get('/:id/users', async function (req, res, next) {
  try {
    let role = await roleModel.findOne({
      _id: req.params.id,
      isDeleted: false
    })
    if (!role) {
      return res.status(404).send("ROLE ID NOT FOUND")
    }

    let users = await userModel.find({
      isDeleted: false,
      role: req.params.id
    }).populate({
      path: 'role',
      select: 'name description'
    })
    res.send(users)
  } catch (error) {
    res.status(404).send(error.message)
  }
})

// READ BY ID
router.get('/:id', async function (req, res, next) {
  try {
    let result = await roleModel.findOne({
      _id: req.params.id,
      isDeleted: false
    })
    if (!result) {
      return res.status(404).send("ID NOT FOUND")
    }
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
})

// UPDATE
router.put('/:id', async function (req, res, next) {
  try {
    let result = await roleModel.findOneAndUpdate(
      {
        _id: req.params.id,
        isDeleted: false
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    )
    if (!result) {
      return res.status(404).send("ID NOT FOUND")
    }
    res.send(result)
  } catch (error) {
    res.status(400).send(error.message)
  }
})

// SOFT DELETE
router.delete('/:id', async function (req, res, next) {
  try {
    let result = await roleModel.findOne({
      _id: req.params.id,
      isDeleted: false
    })
    if (!result) {
      return res.status(404).send("ID NOT FOUND")
    }
    result.isDeleted = true
    await result.save()
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
})

module.exports = router
