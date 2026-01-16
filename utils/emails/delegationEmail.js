const logo = require("../medelaLogo");
const getDelegationCreatedMail = (data) => {
  return `<div
	style="
	  padding: 10px;
	  border: 1.5px solid rgb(167, 158, 158);
	  margin: 20px auto;
	  width: 20cm;
	"
  >
	<header>
	  <img src="${logo}" style="width: 100%; height: 120px" />
	</header>
	<div style="padding: 10px 20px">
	  Dear ${data.delegated_to},
	  <br />
	  <br />
	  This is a system-generated email. Please do not reply.
	  <br />
	  <br />

	  You have been delegated tasks in the CMS application by ${data.delegated_by}. Please
	  log in to the CMS application to access and manage ${data.delegated_from}'s tasks.
	  Contact ${data.delegated_by} or the support team for assistance if needed.
	  <br />
	  <br />
	  Thank you, CMS Application
	</div>
  </div>`;
};

const getDelegationRevokedMail = (data) => {
  return `<header>
	<img src="${logo}" style="width: 100%; height: 120px" />
  </header>
  <div style="padding: 10px 20px">
	Dear ${data.delegated_to},
	<br />
	<br />
	This is a system-generated email. Please do not reply.
	<br />
	<br />The delegation of tasks in the CMS application by ${data.delegated_by} has
	been revoked. You no longer have access to ${data.delegated_from}'s tasks. Please
	discontinue any ongoing work or pending tasks related to the delegation.
	<br />
	<br />
	For further assistance or clarification, kindly reach out to ${data.delegated_by}
	directly.
	<br />
	<br />
	Thank you, CMS Application
  </div>
</div>`;
};

module.exports = {
  getDelegationCreatedMail,
  getDelegationRevokedMail,
};
