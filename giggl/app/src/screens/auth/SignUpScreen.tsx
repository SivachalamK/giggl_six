// SignUpScreen.tsx: Handles creation of profiles and role distributions (customer vs seller)
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { supabase } from "../../lib/supabase";
import { User, Mail, Key } from "lucide-react-native";

interface SignUpScreenProps {
  onSuccess: () => void;
  onNavigateToLogin: () => void;
}

export function SignUpScreen({ onSuccess, onNavigateToLogin }: SignUpScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<'customer' | 'seller'>("customer");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignUp = async () => {
    if (!fullName || !email || !password) {
      setErrorMsg("Please fill in all details");
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    try {
      // Create user auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Create profile in DB
        const { error: profileErr } = await supabase
          .from("profiles")
          .insert({
            id: data.user.id,
            full_name: fullName,
            email,
            role,
          });

        if (profileErr) throw profileErr;

        alert("Registration completed successfully! Please log in.");
        onSuccess();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <User size={44} color="#FF6321" />
        <Text style={styles.title}>Register on Giggl</Text>
        <Text style={styles.subtitle}>Choose role carefully during onboarding</Text>
      </View>

      <View style={styles.roleContainer}>
        <TouchableOpacity 
          style={[styles.roleCell, role === "customer" ? styles.roleActive : null]}
          onPress={() => setRole("customer")}
        >
          <Text style={[styles.roleLabel, role === "customer" ? styles.roleLabelActive : null]}>CUSTOMER (EVENT PLANNER)</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.roleCell, role === "seller" ? styles.roleActive : null]}
          onPress={() => setRole("seller")}
        >
          <Text style={[styles.roleLabel, role === "seller" ? styles.roleLabelActive : null]}>SELLER (SERVICE PROVIDER)</Text>
        </TouchableOpacity>
      </View>

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

      <View style={styles.inputBox}>
        <User size={16} color="#666" style={styles.icon} />
        <TextInput 
          style={styles.input}
          placeholder="Your full name"
          placeholderTextColor="#444"
          value={fullName}
          onChangeText={setFullName}
        />
      </View>

      <View style={styles.inputBox}>
        <Mail size={16} color="#666" style={styles.icon} />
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
        <Key size={16} color="#666" style={styles.icon} />
        <TextInput 
          style={styles.input}
          placeholder="Secure password (min 6 characters)"
          placeholderTextColor="#444"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleSignUp} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>CREATE SECURE ACCOUNT</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={onNavigateToLogin} style={styles.loginLink}>
        <Text style={styles.loginText}>Sign in with existing account</Text>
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
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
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
  roleContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  roleCell: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#222",
    backgroundColor: "#111",
    borderRadius: 12,
    alignItems: "center",
  },
  roleActive: {
    borderColor: "#FF6321",
    backgroundColor: "rgba(255, 99, 33, 0.1)",
  },
  roleLabel: {
    color: "#888",
    fontSize: 8,
    fontWeight: "black",
  },
  roleLabelActive: {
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
  icon: {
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
  loginLink: {
    alignItems: "center",
    marginTop: 18,
  },
  loginText: {
    color: "#FF6321",
    fontSize: 10,
    fontWeight: "bold",
  },
});
export default SignUpScreen;
