const moment = require("moment");
const getGxPAssessmentHTML = (data) => {
  let rowData = "";
  data.data.forEach((item) => {
    rowData += `
		<tr style="display: flex; border: 1px solid #000; border-top: none">
          <th
            style="width: 550px;padding:5px 10px;text-align:start; display: block; border-right: 1px solid #000"
          >
          ${item[0]}
          
          </th>
          <th style="width: 150px;padding:5px 10px; text-align:start; display: block">${item[1]}</th>
        </tr>
		`;
  });
  return {
    footer: `Page <span class="pageNumber"></span> of <span class="totalPages"></span>`,
    body: `
	<div style="width: 95%;display: flex;border:1px solid #000;margin: auto; margin-top: 5%;">
	  <div
		style="
		  height: 100px;
		  width: 25%;
		  border-right: 1px solid #000;
		  display: flex;
		  justify-content: center;
		  align-items: center;
		"
	  >
		<img
		  src="http://localhost:${process.env.PORT}/apsis_logo.png"
		  alt="logo"
		  style="width: 70%"
		/>
	  </div>
	  <div
		style="
		  height: 100px;
		  width: 50%;
		  border-right: 1px solid #000;
		  display: flex;
		  justify-content: center;
		  align-items: center;
		  font-size: 25px;
		  color: #808080;
		"
	  >
		<h5>IT Change Documantaion</h5>
	  </div>
	  <div
		style="
		  height: 100px;
		  width: 25%;
		  display: flex;
		  justify-content: center;
		  align-items: center;
		  color: #808080;
		  font-size: 20px;
		"
	  >
		<h5 style=" color: #808080;">Revision n/a</h5>
	  </div>
	</div>
	<table style="border-collapse: collapse; width: 95%; margin: 20px auto">
	<tbody>
	  <tr>
		<td
		  style="
			border: 1px solid #000;
			text-align: left;
			padding: 8px;
			font-weight: bolder;
			background-color: #afafaf;
		  "
		>
		  Document Type
		</td>
		<td style="border: 1px solid #000; text-align: left; padding: 8px">
		  GxP Assessment
		</td>
	  </tr>
	  <tr>
		<td
		  style="
			border: 1px solid #000;
			text-align: left;
			padding: 8px;
			font-weight: bolder;
			background-color: #afafaf;
		  "
		>
		  Change Number
		</td>
		<td style="border: 1px solid #000; text-align: left; padding: 8px">
		${data.crNo} 
		</td>
	  </tr>
	  <tr>
		<td
		  style="
			border: 1px solid #000;
			text-align: left;
			padding: 8px;
			font-weight: bolder;
			background-color: #afafaf;
		  "
		>
		  Created by
		</td>
		<td style="border: 1px solid #000; text-align: left; padding: 8px">
		${data.created_by}
		</td>
	  </tr>
	  <tr>
		<td
		  style="
			border: 1px solid #000;
			text-align: left;
			padding: 8px;
			font-weight: bolder;
			background-color: #afafaf;
		  "
		>
		  Created date / time
		</td>
		<td style="border: 1px solid #000; text-align: left; padding: 8px">
		${moment(Date.now()).format("DD MMM YYYY HH:MM")}
		</td>
	  </tr>
      <tr>
		<td
		  style="
			border: 1px solid #000;
			text-align: left;
			padding: 8px;
			font-weight: bolder;
			background-color: #afafaf;
		  "
		>
		  Comment
		</td>
		<td style="border: 1px solid #000; text-align: left; padding: 8px">
		${data.comment}
		</td>
	  </tr>
	</tbody>
  </table>

<table style="margin: 20px auto">
      <thead style="margin: 0px; display: block">
        <tr
          style="
            display: flex;
            border: 1px solid #000;
            background-color: #ffc709;
          "
        >
          <th
            style="width: 550px;padding:5px 10px;text-align:start; display: block; border-right: 1px solid #000"
          >
            Questions
          </th>
          <th style="width: 150px;padding:5px 10px; text-align:start; display: block">Answers</th>
        </tr>
      </thead>
      <tbody style="margin: 0px; display: block">
	  ${rowData}
	  <tr style="display: flex; border: 1px solid #000; border-top: none">
          <th
            style="width: 550px;padding:5px 10px;text-align:start; display: block; border-right: 1px solid #000"
          >
		  Still risk assessment required ?
          
          </th>
          <th style="width: 150px;padding:5px 10px; text-align:start; display: block">${data.risk_assessment ? "Yes" : "No"}</th>
        </tr>
      </tbody>
    </table>



	`,
  };
};

module.exports = getGxPAssessmentHTML;
{/* <div style="width: 95%;margin: 20px auto;">
<div style="font-weight: bolder;">Still risk assessment required ?:<span style="color:${
      data.risk_assessment ? "#2D8A39" : "#E2341D"
    };padding-left:10px;">${data.risk_assessment ? "Yes" : "No"}</span></div>
	</div> */}