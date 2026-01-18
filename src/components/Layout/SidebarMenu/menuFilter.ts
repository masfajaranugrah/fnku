export const menuConfig = [
  {
    label: "Main",
    items: [
      {
        name: "Dashboard",
        icon: "dashboard",
        path: "/dashboard",
        permissions: [], // semua role boleh
      },
    ],
  },
  {
    label: "Apps",
    items: [
      {
        name: "Member",
        icon: "person",
        permissions: ["member.view"],
        children: [
          { name: "All Members", path: "/members/team-members/", permissions: ["member.view"] },
        ],
      },
      {
        name: "Role",
        icon: "content_paste",
        permissions: ["role.view"],
        children: [
          { name: "Roles", path: "/roles/", permissions: ["role.view"] },
        ],
      },
      {
        name: "Permission",
        icon: "content_paste",
        permissions: ["permission.view"],
        children: [
          { name: "Permission", path: "/permission/", permissions: ["permission.view"] },
          { name: "Add Permission", path: "/roles/add-permission/", permissions: ["permission.add"] },
          { name: "Role dan Permission", path: "/role-and-permission", permissions: ["permission.assign"] },
        ],
      },
      {
        name: "Depedensi",
        icon: "content_paste",
        permissions: ["department.view"],
        children: [
          { name: "Depedensi", path: "/department", permissions: ["department.view"] },
        ],
      },
      {
        name: "Absensi",
        icon: "content_paste",
        permissions: ["attendance.view"],
        children: [
          { name: "Absensi", path: "/absensi", permissions: ["attendance.view"] },
          { name: "List Absensi", path: "/absensi/list-absensi/", permissions: ["attendance.history"] },
        ],
      },
      {
        name: "Sprint & Standup",
        icon: "support",
        permissions: ["sprint.view"],
        children: [
          { name: "Sprint", path: "/sprint", permissions: ["sprint.view"] },
        ],
      },
    ],
  },
];
