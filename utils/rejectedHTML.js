const RejectHTML = (
  toUser,
  beforeStage,
  CR,
  rejecterUser,
  ConifgurationItem,
  comment,
  currentStage,
  url
) => {
  return `<div style='padding: 50px'>
      <p style='margin: 0px; margin-bottom: 15px'>Dear ${toUser},</p>

      <p style='margin: 0px 0px 10px 0px'>
        ${beforeStage} for Change Request ${CR} has been rejected by ${rejecterUser} for ${ConifgurationItem} having following comments -
      </p>
      <p style='margin: 0px 0px 10px 0px'>
        Comments by ${rejecterUser} - ${comment}
      </p>
      <p style='margin: 0px 0px 10px 0px'>
        Action Suggested - Review ${currentStage}
      </p>
      <p style='margin: 0px 0px 10px 0px'>
        Please click on the button below to see the same -
      </p>
      <a
        class='button-prime'
        style='
            margin-bottom: 10px !important;
            display: inline-block;
            background-color: #f58220;
            color: #fff;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            font-style: normal;
            border: none;
            border-radius: 4px;
            padding: 4px 8px;
            margin-right: 10px;
          '
        href='${url}'
      >
        Document Link
      </a>
      <p style='margin: 0px; margin-bottom: 4px !important'>
        If the above button doesn't work, please click on the link below -
      </p>
      <a
        style='margin-bottom: 30px !important; display: inline-block'
        href='${url}'
        target='_blank'
      >
        ${url}
      </a>
      <br />
      <p style='margin: 0px; margin-bottom: 5px'>Thanking You,</p>
      <p style='margin: 0px; margin-bottom: 5px'>System Admin - Change Management</p>
      <p style='margin: 0px; margin-bottom: 5px'>Medela IT</p>
    </div>`;
};

exports.getRejectionHTML = (toUser, user, config_item, comment, url) => {
  return `<div style="padding: 50px">
        <p style="margin: 0px; margin-bottom: 15px">Dear ${toUser},</p>
      
        <p style="margin: 0px 0px 10px 0px">
        Request raised by you has been rejected by ${user} for ${config_item}  having comments as follows -
          <br />
          <br />
          <p style="margin: 0px 0px 10px 0px">  ${comment}</p>
          Please click on the button below to Approve/Reject the same -
        </p>
        <a
          class="button-prime"
          style="
            margin-bottom: 10px !important;
            display: inline-block;
            background-color: #f58220;
            color: #fff;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            font-style: normal;
            border: none;
            border-radius: 4px;
            padding: 4px 8px;
            margin-right: 10px;
          "
         
          href="${url}"
          >Document Link</a
        >
        <p style="margin: 0px; margin-bottom: 4px !important">
          If the above button doesn't work, please click on the link below -
        </p>
        <a style="margin-bottom: 30px !important; display: inline-block" href="${url}" target="_blank"
          >${url}</a
        >
        <br />
        <p style="margin: 0px; margin-bottom: 5px">Thank you,</p>
        <p style="margin: 0px; margin-bottom: 5px">System Admin - Change Management</p>
        <p style="margin: 0px; margin-bottom: 5px">Medela IT
            </p>
              </div>`;
};

module.exports = RejectHTML;
