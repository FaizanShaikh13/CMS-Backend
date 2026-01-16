const data = [
  {
    column_name: "mobile_no",
    field_name: "Mobile Number",
    reference_model: "User",
  },
  {
    column_name: "user_id",
    field_name: "User ID",
    reference_model: "User",
  },
  {
    column_name: "extension",
    field_name: "Extension",
    reference_model: "User",
  },
  {
    column_name: "roles",
    field_name: "Roles",
    reference_model: "User",
  },
  {
    column_name: "permissions",
    field_name: "Permissions",
    reference_model: "User",
  },
  {
    column_name: "ad_logon_name",
    field_name: "Name",
    reference_model: "User",
  },
  {
    column_name: "email",
    field_name: "Email",
    reference_model: "User",
  },
  {
    column_name: "designation",
    field_name: "Designation",
    reference_model: "User",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "User",
  },
  {
    column_name: "group_name",
    field_name: "Group Name",
    reference_model: "Groups",
  },
  {
    column_name: "user_role_id",
    field_name: "User Role",
    reference_model: "Groups",
  },
  {
    column_name: "user_ids",
    field_name: "Users",
    reference_model: "Groups",
  },
  {
    column_name: "group_name",
    field_name: "Group Name",
    reference_model: "AssignGroups",
  },
  {
    column_name: "user_role_id",
    field_name: "User Role",
    reference_model: "AssignGroups",
  },
  {
    column_name: "user_ids",
    field_name: "Users",
    reference_model: "AssignGroups",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "AssignGroups",
  },

  {
    column_name: "business_process_name",
    field_name: "Business Process Name",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "business_process_type",
    field_name: "Business Process Type",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "global_business_process_expert",
    field_name: "Global Business Process Expert",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "global_technical_expert",
    field_name: "Global Technical Expert",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "business_process_group_id",
    field_name: "Business Process Group",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "validated",
    field_name: "Validated",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "BusinessProcess",
  },
  {
    column_name: "emails",
    field_name: "Emails",
    reference_model: "BusinessProcessTypes",
  },

  {
    column_name: "group_name",
    field_name: "Group Name",
    reference_model: "BusinessProcessGroups",
  },
  {
    column_name: "user_ids",
    field_name: "Users",
    reference_model: "BusinessProcessGroups",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "BusinessProcessGroups",
  },

  {
    column_name: "technical_process_name",
    field_name: "Technical Process Name",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "location",
    field_name: "Scope",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "local_business_process_expert",
    field_name: "Process Expert",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "local_technical_expert",
    field_name: "IT Responsible",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "system_landscape",
    field_name: "System Landscape",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "validated",
    field_name: "Validated",
    reference_model: "TechnicalProcess",
  },
  {
    column_name: "t_business_process_id",
    field_name: "Business Process",
    reference_model: "TechnicalProcess",
  },

  {
    column_name: "configuration_item_name",
    field_name: "Configuration Item Name",
    reference_model: "ConfigurationItems",
  },
  {
    column_name: "t_vendor_id",
    field_name: "Vendor",
    reference_model: "ConfigurationItems",
  },
  {
    column_name: "t_validation_area_id",
    field_name: "Validation Area",
    reference_model: "ConfigurationItems",
  },
  {
    column_name: "vendor_name",
    field_name: "Vendor Name",
    reference_model: "Vendors",
  },
  {
    column_name: "validation_area",
    field_name: "Validation Area",
    reference_model: "ValidationAreas",
  },
  {
    column_name: "location_name",
    field_name: "Location Name",
    reference_model: "Location",
  },
  {
    column_name: "question",
    field_name: "Question",
    reference_model: "GxpQuestions",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "GxpQuestions",
  },

  {
    column_name: "release_name",
    field_name: "Release Name",
    reference_model: "Releases",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "Releases",
  },
  {
    column_name: "development_status",
    field_name: "Development Name",
    reference_model: "DevelopmentStatus",
  },
  {
    column_name: "functional_specification_status",
    field_name: "Functional Specification Status",
    reference_model: "FunctionalSpecificationStatus",
  },
  {
    column_name: "name",
    field_name: "Name",
    reference_model: "Project",
  },
  {
    column_name: "from_user_id",
    field_name: "Delegate from",
    reference_model: "DelegateUser",
  },
  {
    column_name: "to_user_id",
    field_name: "Delegate to",
    reference_model: "DelegateUser",
  },
  {
    column_name: "active",
    field_name: "Active",
    reference_model: "DelegateUser",
  },
  {
    column_name: "from_user_id",
    field_name: "Replaced to",
    reference_model: "ReplaceUser",
  },
  {
    column_name: "to_user_id",
    field_name: "Replaced With",
    reference_model: "ReplaceUser",
  },
  {
    column_name: "short_description",
    field_name: "Short Description",
    reference_model: "SystemHelpText",
  },
];
