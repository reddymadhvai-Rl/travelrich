import axios from "axios";
import api from "../../utils/axiosInstance";
import BASE_URL, { ENDPOINTS } from "../../config/config";

/* Auth API calls (URLs: ENDPOINTS.auth in utils/constants.js).
   login / forgot / verify / reset are public (plain axios); changePassword sends the Bearer token via `api`. */
const post = async (url, body) => (await axios.post(`${BASE_URL}${url}`, body)).data;

export const authApi = {
  login: (body) => post(ENDPOINTS.auth.login, body),                       // { mobile, password }
  sendOtp: (body) => post(ENDPOINTS.auth.forgotPassword, body),            // { mobile }
  verifyOtp: (body) => post(ENDPOINTS.auth.verifyResetOtp, body),          // { mobile, otp }
  resetPassword: (body) => post(ENDPOINTS.auth.resetPassword, body),       // { mobile, newPassword, confirmPassword }
  changePassword: async (body) => (await api.post(ENDPOINTS.auth.changePassword, body)).data, // { oldPassword, newPassword, confirmPassword }
};
