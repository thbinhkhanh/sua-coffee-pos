import React from 'react';
import {
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CheckRounded,
  ContentCopyRounded,
  VisibilityOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';

const PASSWORD_TEXT_SX = {
  flex: 1,
  minWidth: 0,
  overflowWrap: 'anywhere',
  fontFamily: 'monospace',
  fontSize: 12,
  fontWeight: 600,
  color: '#334155',
};

const ACTION_BTN_BASE_SX = {
  width: 31,
  height: 31,
  border: '1px solid #e2e8f0',
  borderRadius: 2,
  bgcolor: '#fff',
  '&:hover': {
    bgcolor: '#eff6ff',
    color: '#1766b1',
  },
};

export default function PasswordCell({
  item,
  rowKey,
  isVisible,
  isCopied,
  getPasswordValue,
  onToggleVisibility,
  onCopyPassword,
}) {
  const rawPassword = getPasswordValue(item);

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={0.5}
      sx={{ minWidth: 0 }}
    >
      <Typography sx={PASSWORD_TEXT_SX}>
        {rawPassword
          ? isVisible
            ? rawPassword
            : '••••••••••••'
          : '—'}
      </Typography>

      <Tooltip title={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
        <IconButton
          size="small"
          onClick={() => onToggleVisibility(rowKey)}
          sx={{
            ...ACTION_BTN_BASE_SX,
            color: '#64748b',
          }}
        >
          {isVisible ? (
            <VisibilityOffRounded sx={{ fontSize: 17 }} />
          ) : (
            <VisibilityRounded sx={{ fontSize: 17 }} />
          )}
        </IconButton>
      </Tooltip>

      <Tooltip title="Sao chép mật khẩu">
        <span>
          <IconButton
            size="small"
            disabled={!rawPassword}
            onClick={() =>
              onCopyPassword({
                ...item,
                id: rowKey,
              })
            }
            sx={{
              ...ACTION_BTN_BASE_SX,
              color: isCopied ? '#059669' : '#64748b',
            }}
          >
            {isCopied ? (
              <CheckRounded sx={{ fontSize: 17 }} />
            ) : (
              <ContentCopyRounded sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}