-- create system help text table 

CREATE TABLE t_system_help_text (
	id int IDENTITY(1,1) NOT NULL,
	uuid char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	tooltip_area nvarchar(100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	stage_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	short_description nvarchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	active bit NOT NULL,
	created_by char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	updated_by char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_system_help_text__7F427930A7F1802E PRIMARY KEY (uuid),
	CONSTRAINT FK__t_status_254835CD FOREIGN KEY (stage_id) REFERENCES [t_statuses  ](uuid),
	CONSTRAINT FK__t_system_help_text_create_27307E3F FOREIGN KEY (created_by) REFERENCES t_users(uuid),
	CONSTRAINT FK__t_system_help_text_updated_2824A278 FOREIGN KEY (updated_by) REFERENCES t_users(uuid)
);

INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(76, N'2f4368a4-e579-4375-95dd-32b4feba6299', N'Required Training Provided', N'34b22e0e-0d79-417c-a615-1461bdab2e2a', N'<p><strong>Training Step</strong></p>', 1, NULL, NULL, N'2023-03-23 07:21:53.094 +00:00', N'2023-05-05 10:30:37.874 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(74, N'46e7b393-cfb2-464e-94b8-06e72dd47d4c', N'Testing Done Successfully', N'b3b30002-2d8d-4328-8ba3-ede5b5947eba', N'<p>testing done successfully</p>', 1, NULL, NULL, N'2023-03-23 07:21:52.863 +00:00', N'2023-05-05 10:29:48.278 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(73, N'4f8ca6b0-71a2-475f-9d11-6cc083eea7b9', N'Authorization Change', N'02f1a107-6924-40ae-982b-52363a166a9b', N'<p><strong>Change Approval Step, <em><u>Authorization</u></em></strong></p>', 1, NULL, NULL, N'2023-03-23 07:21:52.682 +00:00', N'2023-05-05 10:29:32.988 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(75, N'ca441fd7-9be6-48a1-8b72-eb7d7b6dc40c', N'Process/System Documentation Updated', N'd240cc6b-a8bf-4fd0-b1d6-8197ed5c1fd5', N'<p><strong>Documentation Step</strong></p>', 1, NULL, NULL, N'2023-03-23 07:21:52.977 +00:00', N'2023-05-05 10:30:14.048 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(72, N'd4923a11-f7c4-4134-a00c-a0240d5fac3d', N'Training', N'02f1a107-6924-40ae-982b-52363a166a9b', N'<h3><strong>Change Approval Step, <em><u>Training</u></em></strong></h3>', 1, NULL, NULL, N'2023-03-23 07:21:52.581 +00:00', N'2023-05-05 10:27:32.92 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(77, N'e8f711dd-b498-4010-ae83-f60cbe53b5be', N'Testing, Incl. Negative Testing and Documented Done Successfully', N'6d5457c3-1d91-4429-a896-9ae5c1c062f4', N'  <p><strong>UAT step</strong></p>', 1, NULL, NULL, N'2023-03-23 07:21:53.209 +00:00', N'2023-05-05 10:30:50.64 +00:00');
INSERT INTO t_system_help_text (id, uuid, tooltip_area, stage_id, short_description, active, created_by, updated_by, created_at, updated_at) VALUES(71, N'fb1b64a0-f38d-4b09-bfd2-540f8c6cbb45', N'Document Update', N'02f1a107-6924-40ae-982b-52363a166a9b', N'<p>Change Approval step, <strong><em><u>Document</u></em></strong></p>', 1, NULL, NULL, N'2023-03-23 07:21:52.483 +00:00', N'2023-05-05 10:29:00.789 +00:00');


-- create functional status table

CREATE TABLE t_functional_specification_status (
	id int IDENTITY(1,1) NOT NULL,
	uuid char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	functional_specification_status nvarchar(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	active bit DEFAULT 1 NOT NULL,
	created_by char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	updated_by char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_funct_spec__7F427930F3A54AEB PRIMARY KEY (uuid)
);

-- add fk in change table for functional status 

ALTER TABLE t_change_requests
ADD functional_specification_status_id char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

ALTER TABLE t_change_requests
ADD CONSTRAINT t_change_requests_functional_specification_status
FOREIGN KEY (functional_specification_status_id) REFERENCES t_functional_specification_status(uuid);


-- buisness process type column 

ALTER TABLE t_business_process ADD business_process_type varchar(100) NULL;

-- update order column of status 

ALTER TABLE [t_statuses  ] ALTER COLUMN [order] numeric(10,0) NOT NULL;

-- add new status for draft survey

SET IDENTITY_INSERT [t_statuses  ] ON
INSERT
	INTO
	[t_statuses  ] (id,
	uuid,
	status_name,
	active,
	[order],
	created_by,
	updated_by,
	created_at,
	updated_at)
VALUES(18,
N'8855a477-6cf4-4b6f-b1ee-2a93c7de7aa1',
N'Change Request Information',
-1,
0,
N'e6a168dd-81ce-46b7-80b3-d3aafa38c6d6',
NULL,
N'2022-01-14 12:16:03.928 +00:00',
N'2022-01-14 12:16:03.928 +00:00');
SET IDENTITY_INSERT [t_statuses  ] OFF


-- add table meta data table 



CREATE TABLE [t_table_meta_data] (
	id int IDENTITY(1,1) NOT NULL,
	uuid char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	tableName nvarchar(255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	hiddenColumns text COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	columnOrder text COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	columnWidth text COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_tenant_meta_data__7F4279300F43DEE3 PRIMARY KEY (uuid),
);

alter table t_table_meta_data add userId char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
CONSTRAINT FK__t_user__userid__71C891C7 FOREIGN KEY (userId) REFERENCES t_users(uuid) ON
DELETE
	CASCADE;
alter table t_table_meta_data add pageSize numeric(10,0) NULL;



-- create buisness process types table  

CREATE TABLE t_business_process_types (
	uuid char(36) COLLATE Latin1_General_CI_AS NOT NULL,
	business_process_type nvarchar(50) COLLATE Latin1_General_CI_AS NOT NULL,
	emails nvarchar(MAX) COLLATE Latin1_General_CI_AS NULL DEFAULT '',
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_busine__7F427930D06B6F5A PRIMARY KEY (uuid)
);

INSERT INTO t_business_process_types (uuid, business_process_type, emails, created_at, updated_at) VALUES(N'41435a18-9911-4705-933f-104365b172f3', N'IT Applications', NULL, N'2022-09-26 10:39:18.409 +00:00', N'2022-09-26 10:39:18.409 +00:00');
INSERT INTO t_business_process_types (uuid, business_process_type, emails, created_at, updated_at) VALUES(N'41435a18-9911-4705-933f-104365b172f4', N'IT Infrastructure', NULL, N'2022-09-26 10:39:18.409 +00:00', N'2022-09-26 10:39:18.409 +00:00');


-- at 26 april 

-- admin audit trail tables 


CREATE TABLE t_admin_audit_trials (
	uuid char(36) COLLATE Latin1_General_CI_AS NOT NULL,
	reference_model nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	reference_table nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	reference_id int NULL,
	[type] nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	changes nvarchar(MAX) COLLATE Latin1_General_CI_AS NULL,
	[action] nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	created_by_dn nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	created_by_email nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_admin___7F427930DAA9935D PRIMARY KEY (uuid)
);

CREATE TABLE t_admin_audit_trial_fields (
	uuid char(36) COLLATE Latin1_General_CI_AS NOT NULL,
	column_name nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	field_name nvarchar(255) COLLATE Latin1_General_CI_AS NULL,
	created_at datetimeoffset NOT NULL,
	updated_at datetimeoffset NOT NULL,
	CONSTRAINT PK__t_admin___7F4279302D61A001 PRIMARY KEY (uuid)
);

-- add new column in users table 
ALTER  table t_admin_audit_trial_fields add reference_model nvarchar(255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;

-- add new column in users table 
ALTER  table t_users add permissions nvarchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL;


-- add new column in buisness process groups table 
ALTER table t_assign_group add user_ids nvarchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS default '';
-- add new column in assign groups table 
ALTER table t_business_process_group add user_ids nvarchar(MAX) COLLATE SQL_Latin1_General_CP1_CI_AS default '';


-- create delegate table 
CREATE TABLE [t_delegate_user] ([uuid] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS ,
[from_user_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
[to_user_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
[created_at] DATETIMEOFFSET NOT NULL,
[updated_at] DATETIMEOFFSET NOT NULL,
PRIMARY KEY ([uuid]),
FOREIGN KEY ([from_user_id]) REFERENCES [t_users] ([uuid]) ON
DELETE
	CASCADE,
	FOREIGN KEY ([to_user_id]) REFERENCES [t_users] ([uuid]))

	ALTER TABLE t_delegate_user ADD active bit DEFAULT 1 NULL;
	ALTER TABLE t_delegate_user ADD revoked_at datetimeoffset NULL;

-- create rplace user table 
CREATE TABLE [t_replace_user] ([uuid] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS ,
[from_user_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
[to_user_id] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
[created_at] DATETIMEOFFSET NOT NULL,
[updated_at] DATETIMEOFFSET NOT NULL,
PRIMARY KEY ([uuid]),
FOREIGN KEY ([from_user_id]) REFERENCES [t_users] ([uuid]) ON
DELETE
	CASCADE,
	FOREIGN KEY ([to_user_id]) REFERENCES [t_users] ([uuid]))


-- add isDeletated field in gxp question 
ALTER  table t_gxp_questions add isDeleted bit DEFAULT 0 NOT NULL;


-- update field name in audit trail fields
update t_admin_audit_trial_fields set field_name = 'Delegated from' where field_name ='Delegate from';
update t_admin_audit_trial_fields set field_name = 'Delegated to' where field_name ='Delegate to';

-- alter t_admin_audit_trials collation
ALTER TABLE t_admin_audit_trials ALTER COLUMN [reference_model] char(36) COLLATE SQL_Latin1_General_CP1_CI_AS



-- new added field for uat issue on 18 may

ALTER  table t_admin_audit_trials add affected_instance nvarchar(255) COLLATE Latin1_General_CI_AS NULL;
INSERT INTO t_admin_audit_trial_fields (uuid, column_name, field_name, reference_model, created_at, updated_at) VALUES(N'ceb92498-acad-4c78-bb82-0cbab7ea0ad1', N'short_description', N'Short Description', N'SystemHelpText', N'2023-04-26 10:40:25.827 +00:00', N'2023-04-26 10:40:25.827 +00:00');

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
VALUES(15,
N'3C224BD0-C3E5-4BCD-BD3C-E832A94FC571',
N'Release Manager',
N'3c8327b6-c0dc-4247-8266-e5e3fbd4e023',
NULL,
1,
N'2022-01-14 12:17:24.592 +00:00',
N'2022-01-14 12:17:24.592 +00:00');
SET IDENTITY_INSERT [t_roles] OFF;


ALTER  table t_users add is_Release_Manager bit DEFAULT 0 NULL;

UPDATE t_users 
SET permissions = (
  SELECT STRING_AGG(permission_id,  ',')
  FROM t_user_permissions
  WHERE t_user_permissions.user_id = t_users.uuid
) where id >=0;


-- update audit trail field of replace user  on 24 may

update t_admin_audit_trial_fields set field_name = 'Replaced Whom' where uuid ='e4a49340-86d3-4c61-9d9f-2953419b6104';

-- aded new column in t_change_request on 26 may

ALTER  table t_change_requests add uploaded_urs_before_init bit DEFAULT 0 NULL;