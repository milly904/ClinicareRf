import React from "react";
import Logo from "./Logo";
import { sidebarLinks, roleBasedPathPermissions } from "@/utils/constants";
import { NavLink, useLocation, useNavigate} from "react-router";
import Logout from "./Logout";
import { useEffect } from "react";

export default function Sidebar({ user }) {
  const location = useLocation();
  const path = location.pathname;
  const navigate = useNavigate();
  const roles = ["patient", "doctor", "admin", "nurse", "staff"];
  //match user role based of our array using the find method
  const userRole = roles.find((role) => role === user?.role);
  const isAuthorized =
    (userRole === "admin" && roleBasedPathPermissions.admin.allowedSubpaths) ||
    (userRole === "doctor" &&
      roleBasedPathPermissions.doctor.allowedSubpaths) ||
    (userRole === "patient" &&
      roleBasedPathPermissions.patient.allowedSubpaths) ||
    (userRole === "nurse" && roleBasedPathPermissions.nurse.allowedSubpaths) ||
    (userRole === "staff" && roleBasedPathPermissions.staff.allowedSubpaths);

    useEffect(() => {
    const allowedPaths =
      roleBasedPathPermissions[userRole]?.allowedSubpaths || [];
    const isPathAllowed = allowedPaths.includes(path);
    if (!isAuthorized || !isPathAllowed) {
      navigate("/dashboard");
    }
  }, [isAuthorized, navigate, path, userRole]);

  return (
    <div className="hidden lg:block min-h-[100vh] fixed z-50 w-[200px]">
      <Logo classname="pt-3" />
      <div className="overflow-y-auto h-[calc(100vh-150px)] space-y-2">
        {sidebarLinks.map((section) => (
          <div key={section.title}>
            <p className="text-xs font-semi-bold text-gray-500 my-4">
              {section.title === "Management" && userRole === "patient"
                ? ""
                : section.title}
            </p>
            <div className="flex flex-col">
              {section.links.filter((subPaths) => {
                if (
                  roleBasedPathPermissions[userRole] &&
                  isAuthorized.includes(subPaths.to)
                ) {
                  return true;
                }
                return false;
              }).map((link) => (
                <NavLink
                  key={link.id}
                  to={link.to}
                  className={({ isActive }) =>
                    `${
                      isActive || path.split("/")[2] === link.to
                        ? "text-blue-500 font-bold bg-blue-100  rounded-full"
                        : ""
                    } p-1.5 flex items-center gap-2 hover:text-blue-500 transition-all duration-300`
                  }
                  viewTransition
                  end
                >
                  <link.icon className="h-5 w-5" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Logout />
    </div>
  );
}
