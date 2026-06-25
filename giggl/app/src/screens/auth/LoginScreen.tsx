// LoginScreen.tsx: Custom mobile login interface with customizable customer, seller, and administrator routing
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { supabase } from "../../lib/supabase";
import { useAuthStore } from "../../store/authStore";
import { Shield, Mail, Key } from "lucide-react-native";

interface LoginScreenProps {
  onSuccess: () => void;
  onNavigateToSignUp: () => void;
}

export function LoginScreen({ onSuccess, onNavigateToSignUp }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<'customer' | 'seller' | 'admin'>("customer");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { setUser, setSessionToken } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMsg("Please fill in all details");
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    try {
      // Sign in with email
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        setSessionToken(data.session.access_token);
        
        // Fetch matching role profile
        const { data: profile, error: profileErr } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .single();

        if (profileErr) throw profileErr;

        if (profile.role !== role) {
          setErrorMsg(`User role mismatch. Registered as ${profile.role.toUpperCase()}`);
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        setUser({
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          role: profile.role,
          avatarUrl: profile.avatar_url,
          createdAt: profile.created_at,
        });

        onSuccess();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Auth login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoArea}>
        <Shield size={44} color="#FF6321" />
        <Text style={styles.appName}>Giggl Portal Login</Text>
        <Text style={styles.subtitle}>Secure transaction and planning platform</Text>
      </View>

      <View style={styles.roleGrid}>
        {(['customer', 'seller', 'admin'] as const).map((r) => (
          <TouchableOpacity 
            key={r} 
            style={[styles.roleBtn, role === r ? styles.roleBtnActive : null]}
            onPress={() => setRole(r)}
          >
            <Text style={[styles.roleText, role === r ? styles.roleTextActive : null]}>
              {r.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

      <View style={styles.inputBox}>
        <Mail size={16} color="#666" style={styles.inputIcon} />
        <TextInput 
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#444"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={styles.inputBox}>
        <Key size={16} color="#666" style={styles.inputIcon} />
        <TextInput 
          style={styles.input}
          placeholder="Password credential"
          placeholderTextColor="#444"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>AUTHENTICATE PORTAL</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={onNavigateToSignUp} style={styles.signupLink}>
        <Text style={styles.signupText}>Create a new Giggl account instead</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
    justifyContent: "center",
    padding: 24,
  },
  logoArea: {
    alignItems: "center",
    marginBottom: 32,
  },
  appName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 12,
  },
  subtitle: {
    color: "#666",
    fontSize: 11,
    marginTop: 4,
  },
  roleGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#222",
    alignItems: "center",
    backgroundColor: "#111",
  },
  roleBtnActive: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.1)",
  },
  roleText: {
    color: "#888",
    fontSize: 9,
    fontWeight: "bold",
  },
  roleTextActive: {
    color: "#FF6321",
  },
  error: {
    color: "#EF4444",
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginVertical: 6,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 12,
    paddingVertical: 12,
  },
  primaryBtn: {
    backgroundColor: "#FF6321",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
  },
  btnText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  signupLink: {
    alignItems: "center",
    marginTop: 18,
  },
  signupText: {
    color: "#FF6321",
    fontSize: 10,
    fontWeight: "bold",
  },
});
export default LoginScreen;
