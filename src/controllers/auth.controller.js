export function getMe(req, res) {
  const { id, name, email, role } = req.user;

  res.status(200).json({
    status: "ok",
    user: {
      id,
      name,
      email,
      role,
    },
  });
}

export function getAdminTest(req, res) {
  res.status(200).json({
    status: "ok",
    message: "Admin access granted.",
    user: req.user,
  });
}
