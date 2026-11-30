import { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

const userLogin = async (req: Request, res: Response) => {
  try {
    const result = await authService.userLoginFromDb(req.body);

    const { refreshToken } = result;

    res.cookie("refreshToken", refreshToken, {
      secure: false, //http-false,  https - true, in production: true , in localhost: false
      httpOnly: true, // prevent xss attack
      sameSite: "lax", // none, strict, lax
      //maxAge:
      path: "/",
      domain: "localhost", // .example.com
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User login successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const generateToekn = async (req: Request, res: Response) => {
  try {
    const result = await authService.generateAccessToken(
      req.cookies.refreshToken,
    );

    res.status(200).json({
      sucess: true,
      message: " Access token generated",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  userLogin,
  generateToekn,
};
