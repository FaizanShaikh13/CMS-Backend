const expressAsyncHandler = require("express-async-handler");
const {
  ChangeBusinessCase,
  AuditTrail,
  Statuses,
  AuditTrailRecord,
} = require("../../models");
const GenericMethods = require("../../middlewares/GenericMethods");
const { Op } = require("sequelize");

const previousStepsOrder = {
  1.1: 1,
  6: 1.1,
};

///////get ChangeBusinessCases//

exports.getChangeBusinessCases = expressAsyncHandler(async (req, res) => {
  const query = req.query;
  if (query.limit) {
    query.limit = parseInt(query.limit, 10) || 10;
    query.page = parseInt(query.page, 10) + 1 || 1;
    query.offset = query.limit * (query.page - 1);
  }
  return await GenericMethods.GetAllData(ChangeBusinessCase, query, res);
});

///////create ChangeBusinessCase//

exports.createChangeBusinessCases = expressAsyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      success: false,
      msg: `user not found!`,
    });
  }

  req.body.annual_business_benefits.data.calculated_roi = +(
    ((req.body.one_time_license_costs.data["cab_estimation"]
      .total_one_time_costs +
      req.body.annual_business_costs.data["cab_estimation"]
        .total_annual_costs) /
      req.body.annual_business_benefits.data["cab_estimation"]
        .total_annual_benefits) *
    12
  ).toFixed(1);
  req.body.annual_business_benefits.data.calculated_roi_crb = +(
    ((req.body.one_time_license_costs.data["crb_estimation"]
      .total_one_time_costs +
      req.body.annual_business_costs.data["crb_estimation"]
        .total_annual_costs) /
      req.body.annual_business_benefits.data["crb_estimation"]
        .total_annual_benefits) *
    12
  ).toFixed(1);

  // const Status = await Statuses.findOne({
  //   where: {
  //     uuid: req.body?.status_id,
  //   },
  // });
  // // const json_fields = {
  // //   one_time_license_costs: req.body?.one_time_license_costs,
  // //   annual_business_costs: req.body?.annual_business_costs,
  // //   annual_business_benefits: req.body?.annual_business_benefits,
  // //   status_name: Status.status_name,
  // //   cr_id: req.body.cr_id,
  // // };

  req.body = {
    ...req.body,
    one_time_license_costs: JSON.stringify(req.body?.one_time_license_costs),
    annual_business_costs: JSON.stringify(req.body?.annual_business_costs),
    annual_business_benefits: JSON.stringify(
      req.body?.annual_business_benefits
    ),
  };

  // let dataForAuditTrail = {
  //   change_id: req.body.cr_id,
  //   updated_by_id: req.user.ad_logon_name,
  //   is_created: 0,
  //   is_change_business: true,
  // };

  // const BusinessCaseData = await ChangeBusinessCase.findOne({
  //   where: {
  //     cr_id: req.body.cr_id,
  //   },
  //   order: [["order", "DESC"]],
  // });

  // if (BusinessCaseData) {
  //   await ChangeBusinessCase.destroy({
  //     where: {
  //       cr_id: req.body?.cr_id,
  //       order: { [Op.gt]: req?.body.order },
  //     },
  //   });
  //   const beforeStatus = await Statuses.findOne({
  //     where: {
  //       uuid: BusinessCaseData.dataValues.status_id,
  //     },
  //   });
  //   const before = {
  //     one_time_license_costs: JSON.parse(
  //       BusinessCaseData.dataValues?.one_time_license_costs
  //     ),
  //     annual_business_costs: JSON.parse(
  //       BusinessCaseData.dataValues?.annual_business_costs
  //     ),
  //     annual_business_benefits: JSON.parse(
  //       BusinessCaseData.dataValues?.annual_business_benefits
  //     ),
  //     status_name: beforeStatus.status_name,
  //     cr_id: BusinessCaseData.dataValues.cr_id,
  //   };
  //   if (
  //     BusinessCaseData.dataValues?.one_time_license_costs ===
  //     req.body.one_time_license_costs
  //   ) {
  //     delete before["one_time_license_costs"];
  //     delete json_fields["one_time_license_costs"];
  //   }
  //   if (
  //     BusinessCaseData.dataValues?.annual_business_costs ===
  //     req.body.annual_business_costs
  //   ) {
  //     delete before["annual_business_costs"];
  //     delete json_fields["annual_business_costs"];
  //   }
  //   if (
  //     BusinessCaseData.dataValues?.annual_business_benefits ===
  //     req.body.annual_business_benefits
  //   ) {
  //     delete before["annual_business_benefits"];
  //     delete json_fields["annual_business_benefits"];
  //   }

  //   const changeBusinessCase = await ChangeBusinessCase.update(req.body, {
  //     where: {
  //       uuid: BusinessCaseData?.dataValues?.uuid,
  //     },
  //   });

  //   if (
  //     json_fields["annual_business_benefits"] ||
  //     json_fields["annual_business_costs"] ||
  //     json_fields["one_time_license_costs"]
  //   ) {
  //     const auditTrail = await AuditTrail.create(dataForAuditTrail);

  //     let dataForAuditTrailRecord = {
  //       audit_trail_id: auditTrail?.dataValues?.uuid,
  //       field: "Change Business Case",
  //       before: JSON.stringify(before),
  //       after: JSON.stringify(json_fields),
  //     };
  //     await AuditTrailRecord.create(dataForAuditTrailRecord);

  //     return res.json({ msg: "Updated Successfully" });
  //   }
  //   return res.json({ msg: "Updated Successfully" });
  // }

  // if (previousStepsOrder[req.body.order]) {
  //   const PreviousStepBusinessCaseData = await ChangeBusinessCase.findOne({
  //     where: {
  //       cr_id: req.body?.cr_id,
  //       order: previousStepsOrder[req.body.order],
  //     },
  //   });

  //   if (PreviousStepBusinessCaseData) {
  //     const beforeStatus = await Statuses.findOne({
  //       where: {
  //         uuid: PreviousStepBusinessCaseData.dataValues.status_id,
  //       },
  //     });
  //     const before = {
  //       one_time_license_costs: JSON.parse(
  //         PreviousStepBusinessCaseData.dataValues?.one_time_license_costs
  //       ),
  //       annual_business_costs: JSON.parse(
  //         PreviousStepBusinessCaseData.dataValues?.annual_business_costs
  //       ),
  //       annual_business_benefits: JSON.parse(
  //         PreviousStepBusinessCaseData.dataValues?.annual_business_benefits
  //       ),
  //       status_name: beforeStatus.status_name,
  //       cr_id: PreviousStepBusinessCaseData.dataValues.cr_id,
  //     };
  //     if (
  //       PreviousStepBusinessCaseData.dataValues?.one_time_license_costs ===
  //       req.body.one_time_license_costs
  //     ) {
  //       delete before["one_time_license_costs"];
  //       delete json_fields["one_time_license_costs"];
  //     }
  //     if (
  //       PreviousStepBusinessCaseData.dataValues?.annual_business_costs ===
  //       req.body.annual_business_costs
  //     ) {
  //       delete before["annual_business_costs"];
  //       delete json_fields["annual_business_costs"];
  //     }
  //     if (
  //       PreviousStepBusinessCaseData.dataValues?.annual_business_benefits ===
  //       req.body.annual_business_benefits
  //     ) {
  //       delete before["annual_business_benefits"];
  //       delete json_fields["annual_business_benefits"];
  //     }

  //     if (
  //       json_fields["annual_business_benefits"] ||
  //       json_fields["annual_business_costs"] ||
  //       json_fields["one_time_license_costs"]
  //     ) {
  //       const auditTrail = await AuditTrail.create(dataForAuditTrail);
  //       let dataForAuditTrailRecord = {
  //         audit_trail_id: auditTrail?.dataValues?.uuid,
  //         field: "Change Business Case",
  //         before: JSON.stringify(before),
  //         after: JSON.stringify(json_fields),
  //       };
  //       await AuditTrailRecord.create(dataForAuditTrailRecord);
  //       req.body.created_by = req.user.uuid;
  //       const msg = "Created successfully";
  //       return await GenericMethods.CreateData(
  //         ChangeBusinessCase,
  //         req,
  //         res,
  //         msg
  //       );
  //     }
  //     return res.json({ msg: "done" });
  //   }
  // }

  // if (
  //   req.body?.annual_business_benefits ||
  //   req.body?.annual_business_costs ||
  //   req.body?.one_time_license_costs
  // ) {
  // const auditTrail = await AuditTrail.create(dataForAuditTrail);

  // const beforeData = JSON.parse(JSON.stringify(this.BusinessCaseJsonData));

  // beforeData.one_time_license_costs.data.it_efforts_rate =
  //   req.body?.one_time_license_costs?.data?.it_efforts_rate;
  // beforeData.one_time_license_costs.data.business_efforts_rate =
  //   req.body?.one_time_license_costs?.data?.business_efforts_rate;
  // beforeData.annual_business_costs.data.business_efforts_rate =
  //   req.body?.annual_business_costs?.data?.business_efforts_rate;
  // beforeData.annual_business_costs.data.business_efforts_rate =
  //   req.body?.annual_business_costs?.data?.business_efforts_rate;
  // // Object.keys(beforeData).forEach((ele)=>{
  // //   beforeData[ele].data.it_efforts_rate = req.body?.[ele]?.data?.it_efforts_rate
  // //   beforeData[ele].data.business_efforts_rate = req.body?.[ele]?.data?.business_efforts_rate
  // // })
  // let dataForAuditTrailRecord = {
  //   audit_trail_id: auditTrail?.dataValues?.uuid,
  //   field: "Change Business Case",
  //   before: JSON.stringify(beforeData),
  //   after: JSON.stringify(json_fields),
  // };
  // const auditTrailRecord = await AuditTrailRecord.create(
  //   dataForAuditTrailRecord
  // );
  req.body.created_by = req.user.uuid;
  const msg = "Created successfully";
  return await GenericMethods.CreateData(ChangeBusinessCase, req, res, msg);
  // }
});

///// delete change business case ////

exports.deleteChangeBusinessCase = async (data) => {
  console.log(data);
  try {
    if (data?.order <= 6) {
      const changeBusinessCases = JSON.parse(
        JSON.stringify(
          await ChangeBusinessCase.findOne({
            where: {
              cr_id: data?.cr_id,
            },
            order: [["created_at", "DESC"]],
          })
        )
      );
      console.log(changeBusinessCases);
      if (changeBusinessCases) {
        console.log(changeBusinessCases);
        let dataForAuditTrail = {
          change_id: data.cr_id,
          updated_by_id: data.ad_logon_name,
          is_created: 0,
          is_change_business: true,
        };
        console.log(dataForAuditTrail);
        const auditTrail = await AuditTrail.create(dataForAuditTrail);
        console.log(auditTrail);
        console.log(changeBusinessCases.status_id);
        let beforeStatus = await Statuses.findOne({
          where: {
            uuid: changeBusinessCases.status_id,
          },
        });
        let before = {
          one_time_license_costs: JSON.parse(
            changeBusinessCases?.one_time_license_costs
          ),
          annual_business_costs: JSON.parse(
            changeBusinessCases?.annual_business_costs
          ),
          annual_business_benefits: JSON.parse(
            changeBusinessCases?.annual_business_benefits
          ),
          status_name: beforeStatus.status_name,
          cr_id: changeBusinessCases.cr_id,
        };
        let after = {
          ...JSON.parse(JSON.stringify(this.BusinessCaseJsonData)),
          status_name: "-",
          cr_id: changeBusinessCases.cr_id,
        };

        let dataForAuditTrailRecord = {
          audit_trail_id: auditTrail?.dataValues?.uuid,
          field: "Change Business Case",
          before: JSON.stringify(before),
          after: JSON.stringify(after),
        };

        await AuditTrailRecord.create(dataForAuditTrailRecord);
        console.log("done....\n");
      }

      await ChangeBusinessCase.destroy({
        where: {
          cr_id: data?.cr_id,
          order: { [Op.gte]: data?.order },
        },
      });
    }
    return;
  } catch (error) {
    console.log(error);
    return;
  }
};

exports.createBuisnessCaseAuditTrail = async ({
  cr_id,
  order,
  auditTrailId,
}) => {
  console.log("idhar aaya 2\n", { cr_id, order, auditTrailId });
  const currentBuisnessCaseData = await ChangeBusinessCase.findOne({
    where: {
      cr_id,
      order,
    },
    order: [["created_at", "DESC"]]
  });
  console.log("idhar aaya 3\n", currentBuisnessCaseData);
  if (currentBuisnessCaseData) {
    var previousBuisnessCaseData = await ChangeBusinessCase.findOne({
      where: {
        cr_id,
        uuid: {
          [Op.ne]: currentBuisnessCaseData.uuid,
        },
        order
      },
      order: [["created_at", "DESC"]],
    });
    if (!previousBuisnessCaseData) {
      previousBuisnessCaseData = await ChangeBusinessCase.findOne({
        where: {
          cr_id,
          uuid: {
            [Op.ne]: currentBuisnessCaseData.uuid,
          }
        },
        order: [["created_at", "DESC"]],
      });
    }
    console.log("idhar aaya 4\n", previousBuisnessCaseData);
    var before = {}
    if (!previousBuisnessCaseData) {
      before = JSON.parse(JSON.stringify(this.BusinessCaseJsonData));
    }else{
      before = {
        one_time_license_costs: JSON.parse(
          previousBuisnessCaseData?.dataValues?.one_time_license_costs
        ),
        annual_business_costs: JSON.parse(
          previousBuisnessCaseData?.dataValues?.annual_business_costs
        ),
        annual_business_benefits: JSON.parse(
          previousBuisnessCaseData?.dataValues?.annual_business_benefits
        ),
        status_name: "-",
        cr_id: previousBuisnessCaseData?.dataValues.cr_id,
      };
      console.log("idhar aaya 5\n", before);
    }
    const after = {
      one_time_license_costs: JSON.parse(
        currentBuisnessCaseData.dataValues?.one_time_license_costs
      ),
      annual_business_costs: JSON.parse(
        currentBuisnessCaseData.dataValues?.annual_business_costs
      ),
      annual_business_benefits: JSON.parse(
        currentBuisnessCaseData.dataValues?.annual_business_benefits
      ),
      status_name: "-",
      cr_id: currentBuisnessCaseData.dataValues.cr_id,
    };
    console.log("idhar aaya 6\n", after);
    if (
      previousBuisnessCaseData?.dataValues?.one_time_license_costs ===
      currentBuisnessCaseData.one_time_license_costs
    ) {
      delete before["one_time_license_costs"];
      delete after["one_time_license_costs"];
    }
    if (
      previousBuisnessCaseData?.dataValues?.annual_business_costs ===
      currentBuisnessCaseData.annual_business_costs
    ) {
      delete before["annual_business_costs"];
      delete after["annual_business_costs"];
    }
    if (
      previousBuisnessCaseData?.dataValues?.annual_business_benefits ===
      currentBuisnessCaseData.annual_business_benefits
    ) {
      delete before["annual_business_benefits"];
      delete after["annual_business_benefits"];
    }
    console.log("idhar aaya 7\n", after, before);
    if (
      after["annual_business_benefits"] ||
      after["annual_business_costs"] ||
      after["one_time_license_costs"]
    ) {
      let dataForAuditTrailRecord = {
        audit_trail_id: auditTrailId,
        field: "Change Business Case",
        before: JSON.stringify(before),
        after: JSON.stringify(after),
      };
      console.log("idhar aaya 8\n", dataForAuditTrailRecord);
      await AuditTrailRecord.create(dataForAuditTrailRecord);
    }
  }

  return;
};

exports.BusinessCaseJsonData = {
  one_time_license_costs: {
    label: "One time License Costs (CHF)",

    data: {
      business_efforts_rate: "",
      it_efforts_rate: "",
      business_efforts_tooltip: "",
      it_efforts_tooltip: "",
      cost_center_for_cost_allocation: "",
      cab_estimation: {
        buisness_efforts: 0,
        buisness_estimated_value: 0,
        it_efforts: 0,
        it_efforts_estimated_value: 0,
        external_cost: 0,
        one_time_licensing_cost: 0,
        total_one_time_costs: 0,
      },
      crb_estimation: {
        buisness_efforts: 0,
        buisness_estimated_value: 0,
        it_efforts: 0,
        it_efforts_estimated_value: 0,
        external_cost: 0,
        one_time_licensing_cost: 0,
        total_one_time_costs: 0,
      },
    },
  },
  annual_business_costs: {
    label: "Annual Business Costs (CHF)",
    data: {
      business_efforts_rate: "",
      it_efforts_rate: "",
      business_efforts_tooltip: "",
      it_efforts_tooltip: "",
      internal_order_number: "",
      cab_estimation: {
        buisness_efforts: 0,
        buisness_estimated_value: 0,
        it_efforts: 0,
        external_cost: 0,
        annual_licensing_cost: 0,
        total_annual_costs: 0,
      },
      crb_estimation: {
        buisness_efforts: 0,
        buisness_estimated_value: 0,
        it_efforts: 0,
        external_cost: 0,
        annual_licensing_cost: 0,
        total_annual_costs: 0,
      },
    },
  },
  annual_business_benefits: {
    label: "Annual Business Benefits (CHF)",
    data: {
      calculated_roi: 0,
      calculated_roi_crb: 0,
      cab_estimation: {
        labor_hours_saved: 0,
        opex_savings: 0,
        additional_net_sales: 0,
        other_benefit: 0,
        total_annual_benefits: 0,
      },
      crb_estimation: {
        labor_hours_saved: 0,
        opex_savings: 0,
        additional_net_sales: 0,
        other_benefit: 0,
        total_annual_benefits: 0,
      },
    },
  },
};
