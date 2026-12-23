import {
  getUserDetails,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from "../services/user.service.js";
import {
  validateAccountStatusInput,
  validateRoleInput,
} from "../utils/user.validation.js";

export async function listUsersHandler(req, res) {
  const result = await listUsers(req.query);

  res.status(200).json({
    status: "ok",
    users: result.users,
    pagination: result.pagination,
  });
}

export async function getUserDetailsHandler(req, res) {
  const user = await getUserDetails(req.params.id);

  res.status(200).json({
    status: "ok",
    user,
  });
}

export async function updateUserRoleHandler(req, res) {
  const role = validateRoleInput(req.body);
  const user = await updateUserRole(req.params.id, role, req.user);

  res.status(200).json({
    status: "ok",
    message: "User role updated.",
    user,
  });
}

export async function updateUserStatusHandler(req, res) {
  const status = validateAccountStatusInput(req.body);
  const user = await updateUserStatus(req.params.id, status, req.user);

  res.status(200).json({
    status: "ok",
    message: "User status updated.",
    user,
  });
}
