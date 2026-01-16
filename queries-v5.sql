
-- new role added as Project Portfolio Management on 9th Oct

SET IDENTITY_INSERT [t_roles] ON;
INSERT
	INTO
	t_roles (id,
	uuid,
	role_name,
	created_by,
	updated_by,
	active,
	created_at,
	updated_at)
VALUES(16,
N'3C224BD0-C3E5-4BCD-BD3C-E832A94YAFF1',
N'Project Portfolio Management',
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
NULL,
1,
N'2022-10-09 12:17:24.592 +00:00',
N'2022-10-09 12:17:24.592 +00:00');
SET IDENTITY_INSERT [t_roles] OFF;


ALTER  table t_users add  is_Project_Portfolio_Management bit DEFAULT 0 NULL;

-- new field assign_to_project_id in Change Approval from Project table

ALTER TABLE t_change_requests
ADD assign_to_project_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

ALTER TABLE t_change_requests
ADD CONSTRAINT fk_assign_to_project
FOREIGN KEY (assign_to_project_id) REFERENCES t_projects(uuid);  


-- Effort rates -- 

CREATE TABLE [t_effort_rates] (
    [uuid] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [business_rate] FLOAT NOT NULL,
    [it_rate] FLOAT NOT NULL,
	[created_by] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[updated_by] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[created_at] datetimeoffset NOT NULL,
	[updated_at] datetimeoffset NOT NULL,
	PRIMARY KEY ([uuid])
);


-- Change Business Case Data --

CREATE TABLE [t_change_business_case] (
    [uuid] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
    [one_time_license_costs] TEXT NULL,
    [annual_business_costs] TEXT NULL,
    [annual_business_benefits] TEXT NULL,
    [created_by] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[updated_by] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[created_at] datetimeoffset NOT NULL,
	[updated_at] datetimeoffset NOT NULL,
	PRIMARY KEY ([uuid])
);

ALTER TABLE t_change_business_case
ADD status_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

ALTER TABLE t_change_business_case
ADD CONSTRAINT fk_business_case_status
FOREIGN KEY (status_id) REFERENCES t_statuses(uuid); 

ALTER TABLE t_change_business_case
ADD cr_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

ALTER TABLE t_change_business_case
ADD CONSTRAINT fk_business_case_change_request
FOREIGN KEY (cr_id) REFERENCES t_change_requests(uuid); 

-- Create help text (Business Effort) --

INSERT
	INTO
	t_system_help_text (uuid,
	tooltip_area ,
	stage_id ,
	short_description ,
	active ,
	created_by,
	created_at,
	updated_at
	)
VALUES('41435a18-9911-4705-933f-104365bmon77',
N'Business Effort',
NULL,
NUll,
1,
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
N'2023-10-13 12:17:24.592 +00:00',
N'2023-10-13 12:17:24.592 +00:00');


-- Create help text (IT Effort) --

INSERT
	INTO
	t_system_help_text (uuid,
	tooltip_area ,
	stage_id ,
	short_description ,
	active ,
	created_by,
	created_at,
	updated_at
	)
VALUES('41435a18-9911-4705-933f-104365bsaf29',
N'IT Effort',
NULL,
NUll,
1,
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
N'2023-10-13 12:17:24.592 +00:00',
N'2023-10-13 12:17:24.592 +00:00');

--Create Change approval board -- 

SET IDENTITY_INSERT [t_statuses  ] ON;

ALTER TABLE [t_statuses  ] 
ALTER COLUMN [order] FLOAT;

INSERT
	INTO
	[t_statuses  ](
	id,
	uuid,
	status_name  ,
	active ,
	[order] ,
	created_by ,
	created_at,
	updated_at
	)
VALUES(19,
N'41435a18-9911-4705-933f-104365bsaf29',
N'Change Approval Board',
1,
1.1,
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
N'2023-10-13 12:17:24.592 +00:00',
N'2023-10-13 12:17:24.592 +00:00'
);
SET IDENTITY_INSERT [t_statuses  ] OFF;


-- business process roles table create query--
CREATE TABLE CMS.dbo.t_buisness_process_roles (
	id int IDENTITY(1,1) NOT NULL,
	uuid char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	role_name nvarchar(50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_buisness_process_roles__7F4279300188BE52 PRIMARY KEY (uuid)
);


-- M:M table for buisness process table --
CREATE TABLE CMS.dbo.t_user_buisness_process_role (
	id int IDENTITY(1,1) NOT NULL,
	uuid char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	user_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	buisness_process_role_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_user_buisness_process_role__7F4279304EBA5355 PRIMARY KEY (uuid),
	CONSTRAINT FK__t_user_user_buisness_process_role___13298592 FOREIGN KEY (buisness_process_role_id ) REFERENCES CMS.dbo.t_buisness_process_roles(uuid),
	CONSTRAINT FK__t_user_buisness_process_role__user___12356159 FOREIGN KEY (user_id) REFERENCES CMS.dbo.t_users(uuid)
);
-- add data to buisness process role table --
use CMS;

set identity_insert t_buisness_process_roles on;

INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(10, N'0192b317-e842-41d0-8859-ecc9b010f052', N'CAB-SupportProcess-Masterdata', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(1, N'0cb2866c-95e5-4ce1-92a9-f5446927679d', N'CAB-CoreProcess-IdeaToMarket', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:15:13.608') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:15:13.608') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(9, N'2996abf2-d513-427f-a877-47b321ac692d', N'CAB-SupportProcess-IT', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(5, N'2a9fc592-219c-4e8d-aae7-106fdfa622a5', N'CAB- CoreProcess-OrderToDelivery', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(6, N'361e40db-c125-4b29-a152-486faa3abe28', N'CAB-SupportProcess-Quality Management', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(7, N'6def71d8-00a2-4922-a6f7-7e3b92987757', N'CAB-SupportProcess-Human Ressource', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(4, N'7f09e964-cd2e-4394-8a8e-afc7ebb2f79a', N'CAB-CoreProcess-MarketToOrder-Sales', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(3, N'c113d37c-6896-4451-bf9d-6a53242dbef9', N'CAB-CoreProcess-MarketToOrder-Marketing', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));
INSERT INTO t_buisness_process_roles
(id, uuid, role_name, created_at, updated_at)
VALUES(8, N'ff430178-a497-4bb2-8fc0-304a50a20d2c', N'CAB-SupportProcess-Fiance', CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset), CAST(CONVERT(datetimeoffset,N'2023-10-18 14:16:45.869') as datetimeoffset));

set identity_insert t_buisness_process_roles off;

--Add cr_version in change request -- 

ALTER TABLE [dbo].[t_change_requests] ADD [cr_version] nvarchar(50) COLLATE SQL_Latin1_General_CP1_CI_AI DEFAULT 5 NULL;
update t_change_requests set cr_version = '4' where id >= 0;

-- Add column is_change_business in t_audit_trail --

ALTER table t_audit_trail add is_change_business bit DEFAULT 0 NULL;

-- Add column order in  t_change_business_case --

ALTER table t_change_business_case add [order] FLOAT NULL;

-- business_process_role_id added in t_business_process --

ALTER TABLE t_business_process
ADD business_process_role_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

ALTER TABLE t_business_process
ADD CONSTRAINT fk_business_process_role_id
FOREIGN KEY (business_process_role_id) REFERENCES t_buisness_process_roles(uuid);  

-- role name changed --
update CMS.dbo.t_roles set role_name ='Change Review Board' where role_name= 'Change Approval Board';

-- status name changed --
update CMS.dbo.[t_statuses  ] set status_name='Change Review Board' where status_name= 'Change Approval';

-- update version existing of cr --

update t_change_requests set cr_version = '5' where t_status_id not in ('b3b30002-2d8d-4328-8ba3-ede5b5947eba',
'6d5457c3-1d91-4429-a896-9ae5c1c062f4',
'd240cc6b-a8bf-4fd0-b1d6-8197ed5c1fd5',
'34b22e0e-0d79-417c-a615-1461bdab2e2a',
'dd62c0eb-3084-49e6-adc9-93dc7b1955f8',
'3246c572-9f08-45b4-9dcf-34314840088f',
'c3127225-9adc-4024-9cb5-c07b6a6a3b56',
'bbf71304-a0c1-4743-93ea-bdefb500e4d3',
'249f2442-59bb-4709-a8ce-d0025256058b');


-- add former_cr_id --

ALTER TABLE [dbo].[t_group] ALTER COLUMN [user_role_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
ALTER TABLE [dbo].[t_change_requests] ADD [former_cr_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;
ALTER TABLE [dbo].[t_change_requests] ADD CONSTRAINT [FK_former_crs] FOREIGN KEY ([former_cr_id]) REFERENCES [dbo].[t_change_requests] ([uuid]) ON DELETE NO ACTION ON UPDATE NO ACTION;


-- is_parked field in change request --

ALTER table t_change_requests add is_parked bit DEFAULT 0 NULL;

-- add code review required in change request --

ALTER table t_change_requests add code_review_required bit DEFAULT 0 NULL;

ALTER table t_change_requests add code_reviewed_and_approved bit DEFAULT 0 NULL;

-- add new role as code reviewer


SET IDENTITY_INSERT [t_roles] ON;
INSERT
	INTO
	t_roles (id,
	uuid,
	role_name,
	created_by,
	updated_by,
	active,
	created_at,
	updated_at)
VALUES(16,
N'3C224BD0-C3E5-4BCD-BD3C-E832A94YAFF2',
N'Code Reviewer',
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
NULL,
1,
N'2022-10-09 12:17:24.592 +00:00',
N'2022-10-09 12:17:24.592 +00:00');
SET IDENTITY_INSERT [t_roles] OFF;

ALTER  table t_users add  is_Code_Reviewer bit DEFAULT 0 NULL;


-- code quality review step create --
SET IDENTITY_INSERT [t_statuses  ] ON;

ALTER TABLE [t_statuses  ] 
ALTER COLUMN [order] FLOAT;

INSERT
	INTO
	[t_statuses  ](
	id,
	uuid,
	status_name  ,
	active ,
	[order] ,
	created_by ,
	created_at,
	updated_at
	)
VALUES(20,
N'41435a18-9911-4705-933f-104365bsaf10',
N'Code Quality Assurance',
1,
7.1,
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
N'2023-10-13 12:17:24.592 +00:00',
N'2023-10-13 12:17:24.592 +00:00'
);
SET IDENTITY_INSERT [t_statuses  ] OFF;


--- set permissions of user

UPDATE t_users 
SET permissions = (
  SELECT STRING_AGG(permission_id,  ',')
  FROM t_user_permissions
  WHERE t_user_permissions.user_id = t_users.uuid
) where id >=0;

-- update buisness case role from fiance to finance
update t_buisness_process_roles set role_name ='CAB-SupportProcess-Finance' where role_name ='CAB-SupportProcess-Fiance';


-- added audit trail field for effort rate
INSERT
	INTO
	t_admin_audit_trial_fields (uuid,
	column_name,
	field_name,
	reference_model,
	created_at,
	updated_at)
VALUES(N'ceb92498-acad-4c78-bb82-0cbab7ea0ad3',
N'business_rate',
N'Business Effort',
N'EffortRates',
N'2023-04-26 10:40:25.827 +00:00',
N'2023-04-26 10:40:25.827 +00:00');

INSERT
	INTO
	t_admin_audit_trial_fields (uuid,
	column_name,
	field_name,
	reference_model,
	created_at,
	updated_at)
VALUES(N'ceb92498-acad-4c78-bb82-0cbab7ea0ad2',
N'it_rate',
N'IT Effort',
N'EffortRates',
N'2023-04-26 10:40:25.827 +00:00',
N'2023-04-26 10:40:25.827 +00:00');

EXEC sp_rename '[dbo].[t_users].[is_Change_Approval_Board]', 'is_Change_Review_Board', 'COLUMN';

INSERT INTO [dbo].[t_admin_audit_trial_fields]
           ([uuid]
           ,[column_name]
           ,[field_name]
           ,[created_at]
           ,[updated_at]
           ,[reference_model])
     VALUES
           (NEWID()
           ,'business_process_role_id'
           ,'Business Process Role'
           ,'2023-04-27 10:36:17.7320000 +00:00'
           ,'2023-04-27 10:36:17.7320000 +00:00'
           ,'BusinessProcess')
GO

-------------------------------------

INSERT INTO [dbo].[t_admin_audit_trial_fields] ( [uuid], [column_name], [field_name], [created_at], [updated_at], [reference_model] )
VALUES
	( NEWID(), N'active', N'Active', '2024-04-06 06:28:45', '2024-04-06 06:28:47', N'Project' );

-------------------------------------

ALTER TABLE t_gxp_questions 
ALTER COLUMN question NVARCHAR(MAX) NOT NULL;

ALTER TABLE t_gxp_questions 
ADD extra_info NVARCHAR(MAX) NULL;