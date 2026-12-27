import 'package:flutter/material.dart';

class AppColors {
  static const bg = Color(0xFF0A0A0A);
  static const card = Color(0xFF161616);
  static const border = Color(0xFF2C2C2C);
  static const primary = Color(0xFF4DB8FF);
  static const green = Color(0xFF10B981);
  static const red = Color(0xFFEF4444);
  static const amber = Color(0xFFF0A33C);
  static const text = Color(0xFFECECEC);
  static const muted = Color(0xFF9CA3AF);
}

ThemeData buildCallVaultTheme() {
  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: AppColors.bg,
    colorScheme: const ColorScheme.dark(
      primary: AppColors.primary,
      secondary: AppColors.green,
      surface: AppColors.card,
      error: AppColors.red,
    ),
    cardTheme: CardThemeData(
      color: AppColors.card,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.border),
      ),
      elevation: 0,
      margin: EdgeInsets.zero,
    ),
    dividerColor: AppColors.border,
  );
}
