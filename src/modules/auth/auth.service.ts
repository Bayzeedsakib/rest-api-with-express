import bcrypt from "bcryptjs";
import { pool } from "../../db";
import { ILogin } from "./auth.interface";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../../Config/Index";
import { Role } from "../../types/index";

const userLoginFromDb = async (payload: ILogin) => {
  //check if the user exist?
  //check if the password match
  //check the user status
  //If all pass then generate jwt token

  const { email, password } = payload;

  const user = await pool.query(
    `
        
        SELECT * FROM users WHERE email = $1
        
        `,
    [email],
  );

  //   console.log(result.rows[0]);
  if (user.rowCount === 0) {
    throw new Error("Invalid credential");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new Error("Invalid credential");
  }

  if (!user.rows[0].is_active) {
    throw new Error("User don't have access");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign(jwtPayload, config.refresh_secret, {
    expiresIn: "10d",
  });

  delete user.rows[0].password;

  return { accessToken, refreshToken, user: user.rows[0] };
};

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized access ");
  }

  const decode = jwt.verify(
    token as string,
    config.refresh_secret,
  ) as JwtPayload;

  const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    decode.email,
  ]);

  if (user.rowCount === 0) {
    throw new Error("User not found");
  }
  if (!user.rows[0].is_active) {
    throw new Error("Forbidden!");
  }

  const JwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(JwtPayload, config.jwt_secret, {
    expiresIn: "1h",
  });

  return { accessToken };
};

export const authService = {
  userLoginFromDb,
  generateAccessToken,
};
