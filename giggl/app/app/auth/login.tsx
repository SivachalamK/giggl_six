// login.tsx: Expo Router route for portal signin
import React from "react";
import { LoginScreen } from "../../src/screens/auth/LoginScreen";
import { router } from "expo-router";

export default function LoginRoute() {
  return (
    <LoginScreen 
      onSuccess={() => {
        router.replace("/");
      }}
      onNavigateToSignUp={() => {
        router.push("auth/signup");
      }}
    />
  );
}
export { LoginRoute };
