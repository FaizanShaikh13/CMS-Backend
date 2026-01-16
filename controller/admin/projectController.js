const expressAsyncHandler = require("express-async-handler");
const { Project } = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { Op } = require("sequelize");
///////get projects//

exports.getProjects = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  var whereObject = {};
  if (!query.all) {
    whereObject = {
      [Op.and]: [
        {
          active: true,
        },
      ],
    }
  }
  console.log(query);
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  return await GenericMethods.GetAllData(Project, {...query, where: whereObject}, res);
});

///////create project//

exports.createProjects = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  if (!req.body.name) {
    return res.status(403).json({
      success: false,
      msg: `Project name can not be empty!`,
    });
  }

  const projectExists = await Project.findOne({
    where: {
      name: {
        [Op.like]: "%" + req.body.name.toLowerCase() + "%",
      },
    },
  });

  var returnMsg = `"${req.body.name}" Project already exists!`;
  if (projectExists && !projectExists.active) {
    returnMsg = `"${req.body.name}" Project already exists but De-activated. You may want to activate it.`;
  }

  if (projectExists) {
    return res.status(403).json({
      success: false,
      msg: returnMsg,
    });
  }

  req.body.created_by = req.user.uuid;
  const msg = "Project created successfully";
  return await GenericMethods.CreateData(Project, req, res, msg);
});

///////Update Project///

exports.updateProject = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;
  const project = await Project.findOne({
    where: {
      uuid,
    },
  });
  if (!project) {
    return res.status(404).json({
      success: false,
      msg: `There is no Project for uuid:${uuid}`,
    });
  }

  const projectExists = await Project.findOne({
    where: {
      name: {
        [Op.like]: "%" + req.body.name.toLowerCase() + "%",
      },
      uuid: {
        [Op.ne]: uuid,
      },
    },
  });

  var returnMsg = `"${req.body.name}" Project already exists!`;
  if (projectExists && !projectExists.active) {
    returnMsg = `"${req.body.name}" Project already exists but De-activated. You may want to activate it.`;
  }

  if (projectExists) {
    return res.status(403).json({
      success: false,
      msg: returnMsg,
    });
  }

  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }
  req.body.updated_by = req.user.uuid;
  await project.update(req.body, { user: req.user });
  return res.status(202).json({
    success: true,
    msg: " Project updated successfully",
  });
});

//////Delete Project////

exports.deleteProject = expressAsyncHandler(async (req, res) => {
  const { uuid } = req.params;

  const project = await Project.findOne({
    where: {
      uuid,
    },
  });
  const updateobj = {
    id: project.id,
    active: !project.active
  }
  await project.update(updateobj, { user: req.user });
  // await project.destroy({ user: req.user });
  return res.status(204).json({
    success: true,
    msg: "Project deleted successfully ",
  });
});
