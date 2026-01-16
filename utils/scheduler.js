const CronJob = require("node-cron");
const changerequestController = require("../controller/ChangeRequest/changerequestController");
const colors = require("colors");
const {
  revokeDelegation,
  checkAndRevokDelegationsFN,
} = require("../controller/delegateUser");

exports.checkAndRevokDelegations = async () => {
  const scheduledJobFunction = CronJob.schedule(
    process.env.CRON_JOB_SCHEDULE_FOR_DELEGATION,
    async () => {
      console.log(
        "Executing Cron-Job For delegation check!".green.inverse.bold
      );
      await checkAndRevokDelegationsFN();
    },
    {
      scheduled: true,
      timezone: process.env.CRON_JOB_TIME_ZONE,
    }
  );

  scheduledJobFunction.start();
};

exports.checkAndCloseAllCancelledRequests = async () => {
  const scheduledJobFunction = CronJob.schedule(
    process.env.CRON_JOB_SCHEDULE_FOR_CRCLOSE,
    async () => {
      console.log("Executing Cron-Job For closed CR Check!".green.inverse.bold);
      await changerequestController.closeAllCancelledRequest();
    },
    {
      scheduled: true,
      timezone: process.env.CRON_JOB_TIME_ZONE,
    }
  );

  scheduledJobFunction.start();
};

exports.initScheduledJobsForMailinig = () => {
  const scheduledJobFunction = CronJob.schedule(
    process.env.CRON_JOB_SCHEDULE_FOR_MAIL,
    () => {
      console.log("Executing Cron-Job For Mailing!".green.inverse.bold);
      changerequestController.sendCronJobMail();
    },
    {
      scheduled: true,
      timezone: process.env.CRON_JOB_TIME_ZONE,
    }
  );

  scheduledJobFunction.start();
};

exports.initScheduledJobsForPowerBi = () => {
  const scheduledJobFunction = CronJob.schedule(
    process.env.CRON_JOB_SCHEDULE_FOR_POWERBI,
    () => {
      console.log(
        "Executing Cron-Job For PowerBi 1st phase!".green.inverse.bold
      );
      changerequestController.getCSVExport();
    },
    {
      scheduled: true,
      timezone: process.env.CRON_JOB_TIME_ZONE,
    }
  );

  scheduledJobFunction.start();

  const scheduledJobFunctionNight = CronJob.schedule(
    process.env.CRON_JOB_SCHEDULE_FOR_POWERBI_NIGHT,
    () => {
      console.log(
        "Executing Cron-Job For PowerBi 2nd phase!".green.inverse.bold
      );
      changerequestController.getCSVExport();
    },
    {
      scheduled: true,
      timezone: process.env.CRON_JOB_TIME_ZONE,
    }
  );

  scheduledJobFunctionNight.start();
};
