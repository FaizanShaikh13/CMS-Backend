const logo = require("./medelaLogo");

const getHTML = (data, url) => {
  return `<div
  style="
	padding: 10px;
	border: 1.5px solid rgb(167, 158, 158);
	margin: 20px auto;
	width:20cm;
  "
>
  <header>
	<img src="${logo}" style="width: 100%;height:120px" />
  </header>
  <div style="padding: 10px 20px">
	<p style="margin: 30px 0px; font-weight: bolder">
	  The status of the following change request has changed
	</p>
	<table style="display: block; width: 100%">
	  <tbody style="display: block; width: 100%">
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;			  
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Change Request:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.request_code}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Business Process:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.business_process}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Technical Process:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.technical_process}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			  border-right: 2px solid #e9ecf5;
			"
		  >
			Configuration item:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.config_item}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Scope:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.scope}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Short Description:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.short_desc}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Action finalized:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.action}
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-bottom: none;
		  "
		>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Next activity:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			${data.next_action}
		  </td>
		</tr>
        ${
          data.rejection_comment
            ? `<tr
                style="
                    display: block;
                    width: 100%;
                    border: 2px solid #e9ecf5;
                    border-bottom: none;
                "
                >
                <td
                    style="
                    display: inline-block;
                    padding: 6px 15px;
                    width: 20%;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    "
                >
                    Reason for Rejection:
                </td>
                <td
                    style="
                    display: inline-block;
                    padding: 6px 15px;
                    width: 70%;
                    border-left: 2px solid #e9ecf5;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    "
                >
                    ${data.rejection_comment}
                </td>
            </tr>`
            : ``
        }
        ${
          data.reason
            ? `<tr
                style="
                    display: block;
                    width: 100%;
                    border: 2px solid #e9ecf5;
                    border-bottom: none;
                "
                >
                <td
                    style="
                    display: inline-block;
                    padding: 6px 15px;
                    width: 20%;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    "
                >
                    Reactivation Reason:
                </td>
                <td
                    style="
                    display: inline-block;
                    padding: 6px 15px;
                    width: 70%;
                    border-left: 2px solid #e9ecf5;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    "
                >
                    ${data.reason}
                </td>
            </tr>`
            : ``
        }
		<tr style="display: block; width: 100%; border: 2px solid #e9ecf5">
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 20%;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			Link to CR:
		  </td>
		  <td
			style="
			  display: inline-block;
			  padding: 6px 15px;
			  width: 70%;
              border-left: 2px solid #e9ecf5;
			  white-space: nowrap;
			  overflow: hidden;
			  text-overflow: ellipsis;
			"
		  >
			<a style="display: inline-block" href="${url}" target="_blank"
			  >${url}</a
			>
		  </td>
		</tr>
		<tr
		  style="
			display: block;
			width: 100%;
			border: 2px solid #e9ecf5;
			border-top: none;
		  "
		>
		  <td style="padding: 6px 15px">
			<p style="margin: 5px 0px">Medela Group</p>
			<p style="margin: 0px; margin-bottom: 5px">Global IT</p>
		  </td>
		</tr>
	  </tbody>
	</table>
  </div>
</div>`;
};

module.exports = getHTML;
