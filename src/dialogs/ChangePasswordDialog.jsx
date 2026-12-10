import React, { useState } from "react";

import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  Stack,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Snackbar,
  Alert,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

const ChangePasswordDialog = ({
  open,
  onClose,
  username,
  user,
  onSuccess,
}) => {
  const activeUsername = String(
    (typeof username === "string" ? username : username?.username) ||
      user?.username ||
      ""
  ).trim();

  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const resetState = () => {
    setNewPw("");
    setConfirmPw("");
    setPwError("");
    setShowPw(false);
    setShowConfirmPw(false);
  };

  const handleClose = () => {
    resetState();
    onClose?.();
  };

  const syncPasswordInBackground = async (targetUsername, nextPassword) => {
    try {
      const userRef = doc(db, "USERS", targetUsername);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        setSnackbar({
          open: true,
          message: "Tài khoản đăng nhập không tồn tại trên hệ thống",
          severity: "error",
        });
        return;
      }

      const userData = userSnap.data();

      if (userData.status === "disabled") {
        setSnackbar({
          open: true,
          message: "Tài khoản đã bị khóa, không thể lưu mật khẩu mới",
          severity: "error",
        });
        return;
      }

      await setDoc(
        userRef,
        {
          username: userData.username || targetUsername,
          matKhau: nextPassword,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Lỗi lưu mật khẩu nền:", err);

      setSnackbar({
        open: true,
        message: "Lưu mật khẩu lên hệ thống thất bại, vui lòng thử lại",
        severity: "error",
      });
    }
  };

  const handleChangePassword = () => {
    if (!activeUsername) {
      setPwError("Không xác định được tài khoản đang đăng nhập");
      return;
    }

    if (!newPw.trim() || !confirmPw.trim()) {
      setPwError("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (newPw !== confirmPw) {
      setPwError("Mật khẩu xác nhận không khớp");
      return;
    }

    const nextPassword = newPw;

    // Đóng dialog và thông báo ngay lập tức
    resetState();
    onClose?.();
    onSuccess?.(activeUsername);

    setSnackbar({
      open: true,
      message: "Đổi mật khẩu thành công",
      severity: "success",
    });

    // Đồng bộ Firestore chạy nền
    syncPasswordInBackground(activeUsername, nextPassword);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={(event, reason) => {
          if (
            reason === "backdropClick" ||
            reason === "escapeKeyDown"
          ) {
            return;
          }

          handleClose();
        }}
        disableEscapeKeyDown
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "8px",
            overflow: "hidden",
            background: "#f8fafc",
            boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
          },
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            px: 3,
            py: 2,
            color: "#fff",
            background: "linear-gradient(135deg, #1976d2, #42a5f5)",
            position: "relative",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                bgcolor: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
              }}
            >
              <LockRoundedIcon
                sx={{
                  fontSize: 18,
                  color: "#1976d2",
                }}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                Đổi mật khẩu
              </Typography>

              <Typography
                sx={{
                  fontSize: 12.5,
                  opacity: 0.9,
                }}
              >
                {activeUsername
                  ? `Tài khoản: ${user?.hoVaTen || activeUsername}`
                  : "Cập nhật mật khẩu tài khoản"}
              </Typography>
            </Box>
          </Stack>

          <IconButton
            onClick={handleClose}
            sx={{
              position: "absolute",
              right: 10,
              top: 10,
              color: "#fff",
              bgcolor: "rgba(255,255,255,0.15)",
              "&:hover": {
                bgcolor: "rgba(255,255,255,0.25)",
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* CONTENT */}
        <DialogContent
          sx={{
            px: 3,
            py: 4,
          }}
        >
          <Stack spacing={2.2}>
            <TextField
              label="Mật khẩu mới"
              type={showPw ? "text" : "password"}
              fullWidth
              size="small"
              value={newPw}
              onChange={(e) => {
                setNewPw(e.target.value);
                if (pwError) setPwError("");
              }}
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={() => setShowPw((prev) => !prev)}
                    >
                      {showPw ? (
                        <VisibilityOffRoundedIcon fontSize="small" />
                      ) : (
                        <VisibilityRoundedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Nhập lại mật khẩu"
              type={showConfirmPw ? "text" : "password"}
              fullWidth
              size="small"
              value={confirmPw}
              onChange={(e) => {
                setConfirmPw(e.target.value);
                if (pwError) setPwError("");
              }}
              autoComplete="new-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={() => setShowConfirmPw((prev) => !prev)}
                    >
                      {showConfirmPw ? (
                        <VisibilityOffRoundedIcon fontSize="small" />
                      ) : (
                        <VisibilityRoundedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {pwError && (
              <Typography
                sx={{
                  color: "#d32f2f",
                  fontSize: 13.5,
                  fontWeight: 600,
                  textAlign: "center",
                }}
              >
                {pwError}
              </Typography>
            )}
          </Stack>
        </DialogContent>

        {/* ACTIONS - CĂN GIỮA */}
        <Box
          sx={{
            px: 3,
            pb: 3,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Button
              variant="outlined"
              onClick={handleClose}
              sx={{
                minWidth: 110,
                height: 42,
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Hủy
            </Button>

            <Button
              variant="contained"
              onClick={handleChangePassword}
              sx={{
                minWidth: 130,
                height: 42,
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 700,
                background:
                  "linear-gradient(135deg, #1976d2, #42a5f5)",
                boxShadow: "0 10px 20px rgba(25,118,210,0.25)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #1565c0, #1976d2)",
                },
              }}
            >
              Xác nhận
            </Button>
          </Stack>
        </Box>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((s) => ({
            ...s,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ChangePasswordDialog;