exports.userCreatedEmail = (user, email, password, url) => {
  return `<div style='padding: 50px'>
		<p style='margin: 0px; margin-bottom: 15px'>Dear ${user},</p>
  
		<p style='margin: 0px 0px 10px 0px'>
	Your account has been created in CMS (Change Management System).  
		  <p style='margin: 0px 0px 10px 0px'>
		  We have created an random password for you. Use follwing credentials to login in CMS.
		  </p>
		  <p style='margin: 0px 0px 10px 0px'>
		  Email :- ${email}
		  </p>
		  <p style='margin: 0px 0px 10px 0px'>
		  Password :- ${password}
		  </p>
		  Please go to the following link to login further.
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
		  Visit Now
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
	  </div>
	`;
};
