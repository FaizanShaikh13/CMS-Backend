const express = require("express");
const colors = require("colors");
const path = require("path");
const cors = require("cors");
const {
  sequelize,
  AdminAuditTrialFields,
  BuisnessProcessRole,
  BusinessProcess,
  User,
  DelegateUser,
} = require("./models");
const morgan = require("morgan");
const { Error500, Error404 } = require("./middlewares/Errors");
const sendMail = require("./utils/SendEmail");
const getHTML = require("./utils/getHTML");
const { protect } = require("./middlewares/protect");
const {
  sendCronJobMail,
} = require("./controller/ChangeRequest/changerequestController");
const scheduler = require("./utils/scheduler");
const { Op, where, fn, col, DATE, literal } = require("sequelize");
const app = express();
const moment = require("moment");
//middlewares

app.use(express.json());
app.use(morgan("dev"));
app.use(cors());

app.use(require("express-fileupload")());

app.use(express.static(path.join(__dirname, "public")));
app.get("/api/change-request/cron-job", sendCronJobMail);
app.use("/api/auth", require("./routes/authRoutes"));
app.use(protect);
// routes
app.use("/api/table-metadata", require("./routes/tableMetaData"));
app.use(
  "/api/admin/business-process",
  require("./routes/admin/businessProcessRoutes")
);
app.use(
  "/api/admin/validation-area",
  require("./routes/admin/validationareasRoutes")
);
app.use(
  "/api/admin/configuration-items",
  require("./routes/admin/configurationitemsRoutes")
);
app.use(
  "/api/admin/technical-process",
  require("./routes/admin/technicalProcessRoute")
);
app.use("/api/admin/role", require("./routes/admin/roleRoutes"));
app.use("/api/admin/vendor", require("./routes/admin/vendorRoutes"));
app.use("/api/admin/statuses", require("./routes/admin/statusesRoutes"));
app.use(
  "/api/change-request",
  require("./routes/changeRequest/changerequestRoutes")
);
app.use("/api/admin/location", require("./routes/admin/locationRoutes"));
app.use("/api/admin/project", require("./routes/admin/projectRoutes"));
app.use(
  "/api/admin/approval-config",
  require("./routes/admin/approvalconfigsRoutes")
);
app.use(
  "/api/admin/gxp-questions",
  require("./routes/admin/gxpquestionsRoutes")
);
app.use("/api/admin/gxp-answers", require("./routes/admin/gxpanswersRoutes"));
app.use(
  "/api/admin/approval-logs",
  require("./routes/admin/approvallogsRoutes")
);
app.use(
  "/api/admin/approval-settings",
  require("./routes/admin/approvalsettingsRoutes")
);
app.use("/api/admin/releases", require("./routes/admin/releasesRoutes"));
app.use("/api/admin/permissions", require("./routes/admin/permissionsRoutes"));
app.use("/api/sharepoint", require("./routes/sharePoint/SharepointRoutes"));
app.use("/api/activedirectory", require("./routes/ActiveDirectory/adRoutes"));
app.use(
  "/api/release-management",
  require("./routes/changeRequest/releaseManagementRoutes")
);
app.use(
  "/api/admin/system-landscape",
  require("./routes/admin/systemlandscapeRotes")
);
app.use("/api/admin/user-group", require("./routes/admin/groupsRoutes"));
app.use(
  "/api/admin/assign-to-groups",
  require("./routes/admin/assignGroupsRoutes")
);
app.use(
  "/api/admin/development-status",
  require("./routes/admin/developmentstatusRoutes")
);
app.use(
  "/api/admin/functional-specification-status",
  require("./routes/admin/functionalspecificationstatusRoutes")
);
app.use(
  "/api/admin/business-process-groups",
  require("./routes/admin/businessProcessGroupsRoutes")
);
app.use(
  "/api/admin/system-help-text",
  require("./routes/admin/systemHelpTextRoutes")
);
app.use("/api/delegate", require("./routes/dalegateRoutes"));
app.use("/api/replace", require("./routes/replaceUserRoutes"));
app.use("/api/admin/effort-rate", require("./routes/admin/effortratesRoutes"));
app.use(
  "/api/admin/change-business-case",
  require("./routes/admin/changebusinesscaseRoutes")
);
app.use(
  "/api/admin/business-process-role",
  require("./routes/admin/buisnesProcessRoleRoutes")
);

app.get(
  "/api/admin/audit-trails",
  require("./controller/admin/audittrailcontroller").getAdminAuditRecords
);

app.get("/api/test", async (req, res) => {
  const businessProcess = await BusinessProcess.findOne({
    where: { uuid: "aa5ac27a-77f7-4778-a4cb-a8e68de74d0c" },
  });
  console.log(businessProcess);
  const users = await User.findAll({
    include: [
      {
        model: BuisnessProcessRole,
        as: "buisnessProcessRoles",
        where: {
          uuid: businessProcess.business_process_role_id,
        },
      },
    ],
  });
  return res.json(users);
});

app.use(Error404);
app.use(Error500);

if (+process.env.CRON_JOB_ACTIVE_FOR_MAIL) {
  scheduler.initScheduledJobsForMailinig();
}
if (+process.env.CRON_JOB_ACTIVE_FOR_POWERBI) {
  scheduler.initScheduledJobsForPowerBi();
}
if (+process.env.CRON_JOB_ACTIVE_FOR_POWERBI) {
  scheduler.initScheduledJobsForPowerBi();
}

scheduler.checkAndRevokDelegations();
// scheduler.checkAndCloseAllCancelledRequests();

app.listen(process.env.PORT, async () => {
  console.log(
    `Server up on http://${require("ip").address()}:${process.env.PORT}`.cyan
      .inverse
  );
  try {
    await sequelize.authenticate({ loging: true });
    // await BuisnessProcessRole.truncate()
    console.log("Database Connected...".green.inverse.bold);
    require("./config/ADConnection");
  } catch (error) {
    console.log(error);
  }
});
