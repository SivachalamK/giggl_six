// signup.tsx: Expo Router route for registration onboarding
import React from "react";
import { SignUpScreen } from "../../src/screens/auth/SignUpScreen";
import { router } from "expo-router";

export default function SignUpRoute() {
  return (
    <SignUpScreen 
      onSuccess={() => {
        router.replace("auth/login");
      }}
      onNavigateToLogin={() => {
        router.push("auth/login");
      }}
    />
  );
}
export { SignUpRoute };
