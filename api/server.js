const fs = require("fs");
const bodyParser = require("body-parser");
const jsonServer = require("json-server");
const jwt = require("jsonwebtoken");

const server = jsonServer.create();
const router = jsonServer.router("./database.json");

server.use(bodyParser.urlencoded({ extended: true }));
server.use(bodyParser.json());
server.use(jsonServer.defaults());

const SECRET_KEY = "123456789";
const expiresIn = "1h";

// Create a token from a payload
function createToken(payload) {
  return jwt.sign(payload, SECRET_KEY, { expiresIn });
}

// Verify the jwt token
function verifyToken(token) {
  return jwt.verify(token, SECRET_KEY, (err, decode) =>
    decode !== undefined ? decode : err,
  );
}

// Get users from ./users.json
function getUsers() {
  return JSON.parse(fs.readFileSync("./users.json", "UTF-8")).users;
}

// Save users to ./users.json
function saveUsers(users) {
  fs.writeFileSync("./users.json", JSON.stringify({ users }, null, 2));
}

// Check if the user exists in database
function findUser(email, password) {
  return getUsers().find(
    (user) => user.email === email && user.password === password,
  );
}

// Register New User
server.post("/auth/register", (req, res) => {
  console.log("register endpoint called; request body:");
  console.log(req.body);

  const { email, password, role } = req.body;
  const users = getUsers();

  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    const status = 401;
    const message = "Email already exists";
    res.status(status).json({ status, message });
    return;
  }

  // Get the id of last user
  const last_item_id = users.length ? users[users.length - 1].id : 0;

  // Add new user with role 
  const newUser = {
    id: last_item_id + 1,
    email: email,
    password: password,
    role: role || "user",
  };

  users.push(newUser);
  saveUsers(users);

  // Create token for new user
  const access_token = createToken({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
  });

  console.log("Access Token:" + access_token);
  res.status(200).json({ access_token });
});

// Login to one of the users from ./users.json
server.post("/auth/login", (req, res) => {
  console.log("login endpoint called; request body:");
  console.log(req.body);

  const { email, password } = req.body;

  const user = findUser(email, password);

  if (!user) {
    const status = 401;
    const message = "Incorrect email or password";
    res.status(status).json({ status, message });
    return;
  }

  // Create token with role
  const access_token = createToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  console.log("Access Token:" + access_token);
  res.status(200).json({ access_token });
});

// Endpoint to get current authenticated user

server.get("/me", (req, res) => {
  if (
    req.headers.authorization === undefined ||
    req.headers.authorization.split(" ")[0] !== "Bearer"
  ) {
    const status = 401;
    const message = "Error in authorization format";
    res.status(status).json({ status, message });
    return;
  }

  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, SECRET_KEY);

    res.status(200).json({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    });
  } catch (err) {
    const status = 401;
    const message = "Invalid or expired token";
    res.status(status).json({ status, message });
  }
});

// Admin endpoint to list users without exposing passwords
server.get("/admin/users", (req, res) => {
  if (
    req.headers.authorization === undefined ||
    req.headers.authorization.split(" ")[0] !== "Bearer"
  ) {
    const status = 401;
    const message = "Error in authorization format";
    res.status(status).json({ status, message });
    return;
  }

  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, SECRET_KEY);

    if (decoded.role !== "admin") {
      const status = 403;
      const message = "Admin role required";
      res.status(status).json({ status, message });
      return;
    }

    const users = getUsers().map((user) => ({
      id: user.id,
      email: user.email,
      role: user.role,
    }));
    res.status(200).json(users);
  } catch (err) {
    const status = 401;
    const message = "Invalid or expired token";
    res.status(status).json({ status, message });
  }
});

// Protect all routes except /auth/*
server.use(/^(?!\/auth).*$/, (req, res, next) => {
  // Let CORS preflight pass without JWT.
  if (req.method === "OPTIONS") return next();

  if (req.path === "/me") return next();

  if (
    req.headers.authorization === undefined ||
    req.headers.authorization.split(" ")[0] !== "Bearer"
  ) {
    const status = 401;
    const message = "Error in authorization format";
    res.status(status).json({ status, message });
    return;
  }

  try {
    const verifyTokenResult = verifyToken(
      req.headers.authorization.split(" ")[1],
    );

    if (verifyTokenResult instanceof Error) {
      const status = 401;
      const message = "Access token not valid";
      res.status(status).json({ status, message });
      return;
    }

    next();
  } catch (err) {
    const status = 401;
    const message = "Error access_token is revoked";
    res.status(status).json({ status, message });
  }
});

server.use(router);

server.listen(8000, () => {
  console.log("Run Auth API Server en http://localhost:8000");
});
