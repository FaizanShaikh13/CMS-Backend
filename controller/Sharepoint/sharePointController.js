const expressAsyncHandler = require("express-async-handler");
const sp = require("../../config/SPConnnection");

const { DelegateUser, User } = require("../../models");

// create folders at sharepoint
exports.createFoldersAtSharePoint = expressAsyncHandler(
  async (request_code) => {
    return await new Promise(async (resolve, reject) => {
      try {
        await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
        console.log(
          `SharePoint Connected, Creating Request Directories for ${request_code}...`
            .magenta.inverse.bold.underline
        );
        await sp.getWebEndpoint();
        const sharePointDirectorieList = [
          "",
          "/URS",
          "/GxP",
          "/Risk_Analysis",
          "/Functional_Specification",
          "/Development",
          "/UAT",
        ];
        for (let i = 0; i < sharePointDirectorieList.length; i++) {
          let dir = sharePointDirectorieList[i];
          console.log(`${process.env.SP_DIR_PATH}/${request_code}${dir}`);
          await sp.createFolder(
            `${process.env.SP_DIR_PATH}/${request_code}${dir}`
          );
        }
        console.log(
          `Creation done of Request Directories for ${request_code}...`.magenta
            .inverse.bold.underline
        );
        resolve("Sharepoint Directories Created!");
      } catch (error) {
        console.log(error);
        console.log(
          `Attempting One More time Creating Request Directories for ${request_code}...`
            .green.inverse.bold
        );
        reject("Error in creating Sharepoint Directories.");
        // this.createFoldersAtSharePoint(request_code);
      }
    });
  }
);

exports.uploadFiles = expressAsyncHandler(async (files, filePath) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    if (files && !files.length) {
      return await sp.createFile({
        path: filePath,
        fileName: files.name.replace(
          /[`~!@#$%^&*|+\=?;:'",<>\{\}\[\]\\\/]/gi,
          ""
        ),
        data: files.data,
      });
    } else {
      files &&
        files.forEach(async (file) => {
          return await sp.createFile({
            path: filePath,
            fileName: file.name.replace(
              /[`~!@#$%^&*|+\=?;:'",<>\{\}\[\]\\\/]/gi,
              ""
            ),
            data: file.data,
          });
        });
    }
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        resolve("foo");
      }, 300);
    });
  } catch (error) {
    console.log(error.message);
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        reject(error);
      }, 300);
    });
  }
});

exports.getFormattedFileData = (data) => {
  return data
    .filter((item) => item.__metadata.type === "SP.File")
    .map((item) => ({
      uuid: item.UniqueId,
      name: item.Name,
      url: item.LinkingUri
        ? item.LinkingUri
        : `${process.env.SP_URL.split(".com")[0]}.com${item.ServerRelativeUrl}`,
    }));
};

exports.getChangeReviewBoard = expressAsyncHandler(async (req, res) => {
  try {
    await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
    console.log("SharePoint Connected...".magenta.inverse.bold.underline);
    await sp.getWebEndpoint();
    const URS_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/URS`
    );
    const Functional_Specification_Docs = await sp.getContents(
      `${process.env.SP_DIR_PATH}/${req.params.request_code}/Functional_Specification`
    );

    res.json({
      data: {
        folder_path: `${process.env.SP_URL}${process.env.SP_DIR_PATH}/${req.params.request_code}`,
        URS_Docs: this.getFormattedFileData(URS_Docs),
        Functional_Specification_Docs: this.getFormattedFileData(
          Functional_Specification_Docs
        ),
      },
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      data: error.message,
      msg: "Error while getting files from SharePoint",
    });
  }
});

exports.manageSPPermissions = expressAsyncHandler(async (req, res) => {
  await sp.authenticate(process.env.SP_USER, process.env.SP_PASS);
  console.log("SharePoint Connected...".magenta.inverse.bold.underline);
  await sp.getWebEndpoint();
  const { user, path, role, action, domainGroup, change_id } = req.body;

  const delegations = await DelegateUser.findAll({
    include: [
      {
        model: User,
        attributes: ["ad_logon_name", "email"],
        as: "delegatedFrom",
        where: {
          email: user.email,
        },
      },
      {
        model: User,
        attributes: ["ad_logon_name", "email"],
        as: "delegatedTo",
      },
    ],
  });
  var params = {
    logonname: user.email,
    listTitle: `${process.env.SP_DIR_PATH.slice(1)}${path}`,
    targetRoleDefinitionName: role,
    actiontype: action, // accepts 'add' or 'revoke'
    domainGroup,
  };
  await sp.setUserPermission(params);

  for (const user of delegations) {
    var params = {
      logonname: user.dataValues.delegatedTo.dataValues.email,
      listTitle: `${process.env.SP_DIR_PATH.slice(1)}${path}`,
      targetRoleDefinitionName: role,
      actiontype: action, // accepts 'add' or 'revoke'
      domainGroup,
    };
    await sp.setUserPermission(params);
  }
  res.json({ success: true });
});
