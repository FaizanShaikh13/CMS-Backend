/* 
	uncomment Change reques contoller's line 863 (chck in the prod 1st)
	2 new ENV variables:
	CRON_JOB_SCHEDULE_FOR_DELEGATION='0 0 * * *'
	CRON_JOB_SCHEDULE_FOR_CRCLOSE='0 0 * * *'
	
*/

ALTER TABLE CMS.dbo.t_delegate_user ADD end_date datetimeoffset NULL;
ALTER TABLE CMS.dbo.t_users add buisness_process_role_ids text COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

INSERT
	INTO
	CMS.dbo.t_admin_audit_trial_fields (uuid,
	column_name,
	field_name,
	created_at,
	updated_at,
	reference_model)
VALUES(N'01d1dff8-3a71-4766-9155-d3c117a287f0',
N'buisness_process_role_ids',
N'Buisness Process Roles',
'2023-04-26T10:40:25',
'2023-04-26T10:40:25',
N'User');