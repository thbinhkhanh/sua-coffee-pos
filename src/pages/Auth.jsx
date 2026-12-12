
import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Card,
  IconButton,
  InputAdornment,
  Snackbar,
  Alert,
  AppBar,
  Toolbar,
  CircularProgress,
  MenuItem,
} from "@mui/material";

import RemoveRedEyeOutlinedIcon from "@mui/icons-material/RemoveRedEyeOutlined";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

import {
  INITIAL_MENU,
  SIZES,
  TOPPINGS,
} from "../data/initialData";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");

  const [hoVaTen, setHoVaTen] = useState("");
  const [usernameInput, setUsernameInput] = useState("");

  const [userList, setUserList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [matKhau, setMatKhau] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const isRegister = mode === "register";

  // ========================================
  // TẢI DANH SÁCH TÀI KHOẢN
  // Lấy hoVaTen để hiển thị
  // Lấy username để đăng nhập
  // ========================================
  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      setLoadingUsers(true);

      try {
        const snapshot = await getDocs(
          collection(db, "USERS")
        );

        if (cancelled) return;

        const users = snapshot.docs
          .map((item) => {
            const data = item.data();

            return {
              username: data.username || item.id,
              hoVaTen: data.hoVaTen || item.id,
              status: data.status || "active",
            };
          })
          .sort((a, b) =>
            a.hoVaTen.localeCompare(b.hoVaTen, "vi")
          );

        setUserList(users);
      } catch (error) {
        console.error("Lỗi tải danh sách tài khoản:", error);
      } finally {
        if (!cancelled) {
          setLoadingUsers(false);
        }
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  // ========================================
  // CHUẨN HÓA TÊN HIỂN THỊ
  // ========================================
  const normalizeName = (name) =>
    name
      .trim()
      .replace(/\s+/g, " ")
      .toLocaleLowerCase("vi-VN")
      .replace(/(^|\s)\p{L}/gu, (letter) =>
        letter.toLocaleUpperCase("vi-VN")
      );

  // ========================================
  // TẠO TÊN ĐĂNG NHẬP
  // ========================================
  const makeUsername = (name) => {
    return String(name || "")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const usernamePreview = makeUsername(hoVaTen);

  // ========================================
  // THÔNG BÁO
  // ========================================
  const showMessage = (message, severity = "info") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const closeSnackbar = () => {
    setSnackbar((prev) => ({
      ...prev,
      open: false,
    }));
  };

  // ========================================
  // KHỞI TẠO DỮ LIỆU CHO TÀI KHOẢN MỚI
  // ========================================
  const initializeUserData = async (username, profile) => {
    const batch = writeBatch(db);

    const userRef = doc(db, "USERS", username);

    batch.set(userRef, {
      ...profile,
      dataInitialized: true,
      initializedAt: serverTimestamp(),
    });

    // ------------------------------------
    // 1. DANH SÁCH THỨC UỐNG
    // ------------------------------------
    const productRef = collection(
      db,
      "USERS",
      username,
      "SANPHAM"
    );

    const productSnapshot = await getDocs(productRef);

    if (productSnapshot.empty) {
      INITIAL_MENU.forEach((item) => {
        const id = String(item.id);

        batch.set(doc(productRef, id), {
          ...item,
          id,
          active: item.active ?? true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    // ------------------------------------
    // 2. DANH MỤC NHÓM THỨC UỐNG
    // ------------------------------------
    const categoryRef = collection(
      db,
      "USERS",
      username,
      "DANHMUC"
    );

    const categorySnapshot = await getDocs(categoryRef);

    if (categorySnapshot.empty) {
      const categories = [
        ...new Set(
          INITIAL_MENU
            .map((item) => String(item.category || "").trim())
            .filter(Boolean)
        ),
      ];

      categories.forEach((name) => {
        const id = name
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/đ/g, "d")
          .replace(/Đ/g, "d")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

        batch.set(doc(categoryRef, id), {
          id,
          name,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    // ------------------------------------
    // 3. KÍCH THƯỚC S / M / L
    // ------------------------------------
    const sizeRef = collection(
      db,
      "USERS",
      username,
      "KICHTHUOC"
    );

    const sizeSnapshot = await getDocs(sizeRef);

    if (sizeSnapshot.empty) {
      SIZES.forEach((item) => {
        const id = String(item.id);

        batch.set(doc(sizeRef, id), {
          ...item,
          id,
          active: item.active ?? true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    // ------------------------------------
    // 4. TOPPING
    // ------------------------------------
    const toppingRef = collection(
      db,
      "USERS",
      username,
      "TOPPING"
    );

    const toppingSnapshot = await getDocs(toppingRef);

    if (toppingSnapshot.empty) {
      TOPPINGS.forEach((item) => {
        const id = String(item.id);

        batch.set(doc(toppingRef, id), {
          ...item,
          id,
          active: item.active ?? true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

        // ------------------------------------
    // 5. KHỞI TẠO NGUYÊN LIỆU MẶC ĐỊNH
    // ------------------------------------
    const ingredientRef = collection(
      db,
      "USERS",
      username,
      "NGUYENLIEU"
    );

    const ingredientSnapshot = await getDocs(ingredientRef);

    const defaultIngredients = [
      {
        id: "nuoc-ngot",
        name: "Nước ngọt",
        unit: "Lon",
        minStock: 0,
        active: true,
      },
      {
        id: "nuoc-suoi",
        name: "Nước suối",
        unit: "Chai",
        minStock: 0,
        active: true,
      },
    ];

    const existingNames = new Set(
      ingredientSnapshot.docs.map((item) =>
        String(item.data().name || "")
          .trim()
          .toLowerCase()
      )
    );

    defaultIngredients.forEach((item) => {
      if (!existingNames.has(item.name.toLowerCase())) {
        batch.set(doc(ingredientRef, item.id), {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });

    await batch.commit();
  };

  // ========================================
  // ĐĂNG KÝ
  // ========================================
  const handleRegister = async () => {
    const name = normalizeName(hoVaTen);
    const username = makeUsername(name);

    if (!name) {
      showMessage(
        "Vui lòng nhập tên cửa hàng hoặc tên tài khoản!",
        "error"
      );
      return;
    }

    if (!username) {
      showMessage("Tên tài khoản không hợp lệ!", "error");
      return;
    }

    if (!matKhau) {
      showMessage("Vui lòng nhập mật khẩu!", "error");
      return;
    }

    if (matKhau !== xacNhanMatKhau) {
      showMessage(
        "Mật khẩu xác nhận không khớp!",
        "error"
      );
      return;
    }

    setLoading(true);

    try {
      const userRef = doc(db, "USERS", username);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        showMessage(
          `Tên đăng nhập "${username}" đã tồn tại! Vui lòng chọn tên khác.`,
          "error"
        );
        return;
      }

      const profile = {
        username,
        hoVaTen: name,
        matKhau,
        role: "staff",
        status: "active",
        createdAt: serverTimestamp(),
      };

      await initializeUserData(username, profile);

      const loginProfile = {
        username,
        hoVaTen: name,
        role: "staff",
        status: "active",
      };

      // Cập nhật danh sách tài khoản
      setUserList((prev) =>
        [...prev, {
          username,
          hoVaTen: name,
          status: "active",
        }].sort((a, b) =>
          a.hoVaTen.localeCompare(b.hoVaTen, "vi")
        )
      );

      showMessage(
        `Tạo tài khoản "${name}" thành công!`,
        "success"
      );

      onLogin?.(loginProfile);
    } catch (err) {
      console.error("Lỗi đăng ký:", err);

      let message =
        "Không thể đăng ký tài khoản. Vui lòng thử lại.";

      if (
        err.code === "permission-denied" ||
        err.code === "firestore/permission-denied"
      ) {
        message =
          "Không có quyền tạo tài khoản hoặc khởi tạo dữ liệu trong Firestore!";
      } else if (err.code === "unavailable") {
        message = "Lỗi kết nối mạng!";
      }

      showMessage(message, "error");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // ĐĂNG NHẬP
  // ========================================
  const handleLogin = async () => {
    const username = usernameInput.trim();

    if (!username) {
      showMessage(
        "Vui lòng chọn tên đăng nhập!",
        "error"
      );
      return;
    }

    if (!matKhau) {
      showMessage("Vui lòng nhập mật khẩu!", "error");
      return;
    }

    setLoading(true);

    try {
      const userRef = doc(db, "USERS", username);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        showMessage(
          "Tên đăng nhập không tồn tại!",
          "error"
        );
        return;
      }

      const userData = userSnap.data();

      if (userData.status === "disabled") {
        showMessage("Tài khoản đã bị khóa!", "error");
        return;
      }

      if (userData.matKhau !== matKhau) {
        showMessage(
          "Tên đăng nhập hoặc mật khẩu không chính xác!",
          "error"
        );
        return;
      }

      const loginProfile = {
        username: userData.username || username,
        hoVaTen: userData.hoVaTen || username,
        role: userData.role || "staff",
        status: userData.status || "active",
      };

      showMessage("Đăng nhập thành công!", "success");

      onLogin?.(loginProfile);
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);

      let message =
        "Không thể đăng nhập. Vui lòng thử lại!";

      if (
        err.code === "permission-denied" ||
        err.code === "firestore/permission-denied"
      ) {
        message =
          "Không có quyền truy cập dữ liệu tài khoản!";
      } else if (err.code === "unavailable") {
        message = "Lỗi kết nối Firestore!";
      }

      showMessage(message, "error");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // XỬ LÝ FORM
  // ========================================
  const handleSubmit = (e) => {
    e.preventDefault();

    if (loading) return;

    if (isRegister) {
      handleRegister();
    } else {
      handleLogin();
    }
  };

  // ========================================
  // CHUYỂN ĐỔI ĐĂNG NHẬP / ĐĂNG KÝ
  // ========================================
  const switchMode = (nextMode) => {
    setMode(nextMode);
    setHoVaTen("");
    setUsernameInput("");
    setMatKhau("");
    setXacNhanMatKhau("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  // ========================================
  // STYLE Ô NHẬP
  // ========================================
  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      minHeight: 45,
      borderRadius: "8px",
      bgcolor: "#fff",
      fontSize: 14,
      color: "#1e293b",

      "& fieldset": {
        borderColor: "#dbe2ea",
      },

      "&:hover fieldset": {
        borderColor: "#60a5fa",
      },

      "&.Mui-focused fieldset": {
        borderColor: "#1976d2",
        borderWidth: 1.5,
      },
    },

    "& input::-ms-reveal": {
      display: "none",
    },

    "& input::-ms-clear": {
      display: "none",
    },
  };

  const labelSx = {
    fontSize: 12.5,
    fontWeight: 650,
    color: "#334155",
    mb: 0.8,
  };

  // ========================================
  // GIAO DIỆN
  // ========================================
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",

        backgroundImage: `
          linear-gradient(
            135deg,
            rgba(219, 239, 255, 0.12),
            rgba(239, 246, 255, 0.18)
          ),
          url("/background.png")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: {
          xs: "scroll",
          md: "fixed",
        },
        fontFamily:
          '"Segoe UI", "Roboto", Arial, sans-serif',
      }}
    >
      {/* APP BAR */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background:
            "linear-gradient(100deg, #2878bd 0%, #1265a9 55%, #07538f 100%)",
          height: 52,
          justifyContent: "center",
          zIndex: 1200,
          boxShadow:
            "0 3px 12px rgba(15,65,115,0.18)",
        }}
      >
        <Toolbar
          sx={{
            minHeight: "52px !important",
            height: 52,
            px: { xs: 2, sm: 3 },
            gap: 1.2,
          }}
        >
          <Box
            component="img"
            src="/Logo.png"
            alt="Sưa Coffee"
            sx={{
              height: 40,
              width: "auto",
              objectFit: "contain",
              ml: -1,
            }}
          />

          <Typography
            sx={{
              color: "#fff",
              fontSize: 16,
              fontWeight: 800,
              ml: 0.5,
              whiteSpace: "nowrap",
              letterSpacing: 0.5,
            }}
          >
            SƯA COFFEE
          </Typography>

          <Box sx={{ flex: 1 }} />

          <Typography
            sx={{
              display: { xs: "none", sm: "block" },
              color: "#d8ecff",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.8,
            }}
          >
            MANAGEMENT SYSTEM
          </Typography>
        </Toolbar>
      </AppBar>

      {/* NỘI DUNG */}
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          boxSizing: "border-box",
          px: { xs: 2, sm: 3 },
          pt: "76px",
          pb: 3,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* KHUNG ĐĂNG NHẬP */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 760,
            minHeight: { xs: "auto", md: 420 },
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 0.95fr",
            },
            position: "relative",
            overflow: "hidden",
            borderRadius: {
              xs: "14px",
              md: "18px",
            },

            background:
              "linear-gradient(125deg, rgba(40,120,189,0.96) 0%, rgba(18,101,169,0.97) 55%, rgba(7,83,143,0.98) 100%)",

            border:
              "1px solid rgba(255,255,255,0.28)",

            boxShadow:
              "0 16px 42px rgba(15,65,115,0.28)",
          }}
        >
          {/* TRANG TRÍ NỀN */}
          <Box
            sx={{
              position: "absolute",
              width: 320,
              height: 320,
              borderRadius: "50%",
              border:
                "1px solid rgba(255,255,255,0.12)",
              top: -180,
              left: -150,
              pointerEvents: "none",
            }}
          />

          <Box
            sx={{
              position: "absolute",
              width: 350,
              height: 350,
              borderRadius: "50%",
              background:
                "rgba(255,255,255,0.07)",
              bottom: -260,
              left: 10,
              pointerEvents: "none",
            }}
          />

          <Box
            sx={{
              position: "absolute",
              width: 180,
              height: 180,
              borderRadius: "50%",
              border:
                "1px solid rgba(255,255,255,0.08)",
              top: 100,
              left: "35%",
              pointerEvents: "none",
            }}
          />

          {/* BÊN TRÁI */}
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              px: {
                xs: 2.5,
                sm: 3,
                md: 3.5,
              },
              py: {
                xs: 3,
                md: 3.5,
              },
              minHeight: {
                xs: 180,
                md: 420,
              },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <Typography
              sx={{
                fontSize: {
                  xs: 25,
                  sm: 28,
                  md: 30,
                },
                fontWeight: 800,
                letterSpacing: 1.3,
                lineHeight: 1.2,
                mb: 1.2,
                textShadow:
                  "0 2px 8px rgba(0,0,0,0.15)",
              }}
            >
              WELCOME
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: 0.8,
                mb: 1.5,
                color: "#d8ecff",
              }}
            >
              HỆ THỐNG QUẢN LÝ SƯA COFFEE
            </Typography>

            <Typography
              sx={{
                maxWidth: 290,
                fontSize: 12,
                lineHeight: 1.8,
                color: "rgba(255,255,255,0.92)",
              }}
            >
              Chào mừng bạn đến với Hệ thống hỗ
              trợ bán hàng, quản lý đơn hàng, nhập
              hàng, công nợ, doanh thu và kiểm
              soát hoạt động cửa hàng một cách
              thuận tiện, hiệu quả.
            </Typography>

            <Box
              sx={{
                mt: 2.5,
                width: 48,
                height: 3,
                borderRadius: 5,
                bgcolor: "#b9e0ff",
              }}
            />

            <Typography
              sx={{
                mt: 1.2,
                fontSize: 10,
                color: "rgba(255,255,255,0.75)",
              }}
            >
              © SƯA COFFEE MANAGEMENT SYSTEM
            </Typography>
          </Box>

          {/* BÊN PHẢI - FORM */}
          <Box
            sx={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              px: {
                xs: 2,
                sm: 2.5,
                md: 2,
              },
              py: {
                xs: 2.5,
                md: 2,
              },
            }}
          >
            <Card
              elevation={0}
              sx={{
                width: "100%",
                maxWidth: 310,
                borderRadius: "13px",
                bgcolor: "rgba(255,255,255,0.98)",
                px: {
                  xs: 2,
                  sm: 2.5,
                },
                py: 2.5,
                boxShadow:
                  "0 10px 28px rgba(0,35,75,0.2)",
                border:
                  "1px solid rgba(255,255,255,0.8)",
              }}
            >
              {/* ICON */}
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  mx: "auto",
                  mb: 1.3,
                  borderRadius: "14px",
                  bgcolor: "#eaf4fc",
                  color: "#1766b1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                }}
              >
                ☕
              </Box>

              {/* TIÊU ĐỀ */}
              <Box
                sx={{
                  textAlign: "center",
                  mb: 2.2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#155b91",
                    mb: 0.4,
                  }}
                >
                  {isRegister
                    ? "Đăng ký tài khoản"
                    : "Đăng nhập"}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 10.5,
                    color: "#64748b",
                  }}
                >
                  {isRegister
                    ? "Tạo tài khoản để sử dụng hệ thống"
                    : "Đăng nhập để tiếp tục sử dụng hệ thống"}
                </Typography>
              </Box>

              {/* FORM */}
              <Box
                component="form"
                onSubmit={handleSubmit}
              >
                <Stack spacing={1.5}>
                  {/* TÊN TÀI KHOẢN */}
                  {isRegister && (
                    <Box>
                      <Typography sx={labelSx}>
                        Tên cửa hàng / tên tài khoản
                      </Typography>

                      <TextField
                        fullWidth
                        size="small"
                        value={hoVaTen}
                        onChange={(e) =>
                          setHoVaTen(e.target.value)
                        }
                         placeholder="Ví dụ: Thái Phạm"
                        autoComplete="organization"
                        required
                        sx={fieldSx}
                      />

                      {hoVaTen.trim() && (
                        <Typography
                          sx={{
                            mt: 0.7,
                            fontSize: 11,
                            color: "#1766b1",
                            fontWeight: 700,
                            wordBreak: "break-word",
                          }}
                        >
                          Tên đăng nhập:{" "}
                          {usernamePreview || "Chưa hợp lệ"}
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* CHỌN TÊN ĐĂNG NHẬP */}
                  {!isRegister && (
                    <Box>
                      <Typography sx={labelSx}>
                        Chọn tài khoản
                      </Typography>

                      <TextField
                        select
                        fullWidth
                        size="small"
                        value={usernameInput}
                        onChange={(e) =>
                          setUsernameInput(e.target.value)
                        }
                        required
                        sx={fieldSx}
                        SelectProps={{
                          displayEmpty: true,
                          renderValue: (selected) => {
                            if (!selected) {
                              return (
                                <span style={{ color: "#94a3b8" }}>
                                  -- Chọn tài khoản --
                                </span>
                              );
                            }

                            const user = userList.find(
                              (item) => item.username === selected
                            );

                            return user?.hoVaTen || selected;
                          },
                        }}
                      >
                        <MenuItem value="" disabled>
                          -- Chọn tài khoản --
                        </MenuItem>

                        {userList.map((user) => (
                          <MenuItem
                            key={user.username}
                            value={user.username}
                          >
                            {user.hoVaTen}
                          </MenuItem>
                        ))}
                      </TextField>

                      {loadingUsers && (
                        <Typography
                          sx={{
                            mt: 0.5,
                            fontSize: 10.5,
                            color: "#64748b",
                          }}
                        >
                          Đang tải danh sách tài khoản...
                        </Typography>
                      )}

                      {!loadingUsers && userList.length === 0 && (
                        <Typography
                          sx={{
                            mt: 0.5,
                            fontSize: 10.5,
                            color: "#dc2626",
                          }}
                        >
                          Chưa có tài khoản hoặc không tải được danh sách.
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* MẬT KHẨU */}
                  <Box>
                    <Typography sx={labelSx}>
                      Mật khẩu
                    </Typography>

                    <TextField
                      fullWidth
                      size="small"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      value={matKhau}
                      onChange={(e) =>
                        setMatKhau(e.target.value)
                      }
                      placeholder="Nhập mật khẩu"
                      autoComplete={
                        isRegister
                          ? "new-password"
                          : "current-password"
                      }
                      required
                      sx={fieldSx}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              size="small"
                              onClick={() =>
                                setShowPassword((prev) => !prev)
                              }
                              edge="end"
                              aria-label="Hiện hoặc ẩn mật khẩu"
                              sx={{ color: "#64748b" }}
                            >
                              <RemoveRedEyeOutlinedIcon fontSize="small" />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>

                  {/* XÁC NHẬN MẬT KHẨU */}
                  {isRegister && (
                    <Box>
                      <Typography sx={labelSx}>
                        Xác nhận mật khẩu
                      </Typography>

                      <TextField
                        fullWidth
                        size="small"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        value={xacNhanMatKhau}
                        onChange={(e) =>
                          setXacNhanMatKhau(e.target.value)
                        }
                        placeholder="Nhập lại mật khẩu"
                        autoComplete="new-password"
                        required
                        sx={fieldSx}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() =>
                                  setShowConfirmPassword((prev) => !prev)
                                }
                                edge="end"
                                aria-label="Hiện hoặc ẩn mật khẩu xác nhận"
                                sx={{ color: "#64748b" }}
                              >
                                <RemoveRedEyeOutlinedIcon fontSize="small" />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Box>
                  )}

                  {/* NÚT ĐĂNG NHẬP / ĐĂNG KÝ */}
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading || (!isRegister && loadingUsers)}
                    sx={{
                      mt: 0.5,
                      minHeight: 40,
                      borderRadius: "8px",
                      textTransform: "none",
                      fontSize: 13,
                      fontWeight: 750,
                      background:
                        "linear-gradient(100deg, #0879b9, #1262a5)",
                      boxShadow:
                        "0 4px 12px rgba(18,98,165,0.2)",

                      "&:hover": {
                        background:
                          "linear-gradient(100deg, #066ba7, #0d548f)",
                        boxShadow:
                          "0 5px 14px rgba(18,98,165,0.25)",
                      },

                      "&.Mui-disabled": {
                        color: "#fff",
                        background: "#8bb8d9",
                      },
                    }}
                  >
                    {loading ? (
                      <CircularProgress
                        size={21}
                        sx={{ color: "#fff" }}
                      />
                    ) : isRegister ? (
                      "Đăng ký tài khoản  →"
                    ) : (
                      "Đăng nhập  →"
                    )}
                  </Button>
                </Stack>
              </Box>

              {/* CHUYỂN ĐỔI */}
              <Box
                sx={{
                  mt: 2,
                  pt: 1.5,
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  spacing={0.3}
                  flexWrap="wrap"
                >
                  <Typography
                    sx={{
                      fontSize: 10.5,
                      color: "#64748b",
                    }}
                  >
                    {isRegister
                      ? "Bạn đã có tài khoản?"
                      : "Bạn chưa có tài khoản?"}
                  </Typography>

                  <Button
                    size="small"
                    disabled={loading}
                    onClick={() =>
                      switchMode(
                        isRegister ? "login" : "register"
                      )
                    }
                    sx={{
                      minWidth: "auto",
                      py: 0,
                      px: 0.5,
                      fontSize: 11,
                      fontWeight: 750,
                      textTransform: "none",
                      color: "#1766b1",
                    }}
                  >
                    {isRegister
                      ? "Đăng nhập"
                      : "Đăng ký ngay"}
                  </Button>
                </Stack>
              </Box>

              <Typography
                sx={{
                  mt: 1.5,
                  textAlign: "center",
                  fontSize: 9,
                  color: "#94a3b8",
                }}
              >
                SƯA COFFEE MANAGEMENT SYSTEM
              </Typography>
            </Card>
          </Box>
        </Box>
      </Box>

      {/* THÔNG BÁO */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={closeSnackbar}
          sx={{ borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
