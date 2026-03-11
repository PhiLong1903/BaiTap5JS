var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users')

// CREATE
router.post('/', async function (req, res, next) {
  try {
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    })
    await newUser.save()
    res.send(newUser)
  } catch (error) {
    res.status(400).send(error.message)
  }
});

// READ ALL (query by username includes)
router.get('/', async function (req, res, next) {
  try {
    let usernameQ = req.query.username ? req.query.username.trim() : ''
    let data = await userModel.find({
      isDeleted: false,
      username: new RegExp(usernameQ, 'i')
    }).populate({
      path: 'role',
      select: 'name description'
    })
    res.send(data)
  } catch (error) {
    res.status(400).send(error.message)
  }
});

// ENABLE
router.post('/enable', async function (req, res, next) {
  try {
    let result = await userModel.findOne({
      isDeleted: false,
      email: req.body.email,
      username: req.body.username
    })
    if (!result) {
      return res.status(404).send("USER NOT FOUND")
    }
    result.status = true
    await result.save()
    res.send(result)
  } catch (error) {
    res.status(400).send(error.message)
  }
})

// DISABLE
router.post('/disable', async function (req, res, next) {
  try {
    let result = await userModel.findOne({
      isDeleted: false,
      email: req.body.email,
      username: req.body.username
    })
    if (!result) {
      return res.status(404).send("USER NOT FOUND")
    }
    result.status = false
    await result.save()
    res.send(result)
  } catch (error) {
    res.status(400).send(error.message)
  }
})

// READ BY ID
router.get('/:id', async function (req, res, next) {
  try {
    let result = await userModel.findOne({
      _id: req.params.id,
      isDeleted: false
    }).populate({
      path: 'role',
      select: 'name description'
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
    let result = await userModel.findOneAndUpdate(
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
    let result = await userModel.findOne({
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

module.exports = router;
