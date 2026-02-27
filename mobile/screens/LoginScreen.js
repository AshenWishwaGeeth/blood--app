import React, { useState } from "react";
import { 
  View, TextInput, Button, Text, Alert, StyleSheet, 
  TouchableOpacity, ActivityIndicator 
} from "react-native";
import axios from "axios";
import { useRouter } from "expo-router";
import { useAuth } from "./context/AuthContext";  // Change this line

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://192.168.1.10:5000/api/auth/login", {
        email,
        password,
      });

      await login(res.data.user, res.data.token);
      
      Alert.alert("Success", "Login successful!");
      
      // Navigate based on role
      if (res.data.user.role === 'donor') {
        router.push("/donor/dashboard");
      } else {
        router.push("/hospital/dashboard");
      }
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Blood Donation App</Text>
      <Text style={styles.subtitle}>Save Lives, Donate Blood</Text>
      
      <View style={styles.form}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="Enter your email"
          editable={!loading}
        />
        
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          editable={!loading}
        />
        
        {loading ? (
          <ActivityIndicator size="large" color="#d32f2f" />
        ) : (
          <Button title="Login" onPress={handleLogin} />
        )}
        
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text style={styles.registerLink}>Register here</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  form: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 60,
    marginBottom: 10,
    textAlign: "center",
    color: "#d32f2f",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 40,
    textAlign: "center",
    color: "#666",
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 20,
    padding: 12,
    fontSize: 16,
  },
  registerContainer: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  registerText: {
    fontSize: 16,
    color: "#666",
  },
  registerLink: {
    fontSize: 16,
    color: "#d32f2f",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});