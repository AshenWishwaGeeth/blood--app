import React, { useState } from "react";
import { 
  View, TextInput, Button, Text, Alert, StyleSheet, 
  TouchableOpacity, ScrollView, ActivityIndicator 
} from "react-native";
import axios from "axios";
import { useRouter } from "expo-router";
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    role: "donor",
    name: "",
    phone: "",
    address: "",
    blood_type: "A+"
  });

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const handleRegister = async () => {
    // Validation
    if (!formData.email || !formData.password || !formData.name || !formData.phone) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://192.168.1.10:5000/api/auth/register", {
        email: formData.email,
        password: formData.password,
        role: formData.role,
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        blood_type: formData.role === 'donor' ? formData.blood_type : null
      });

      Alert.alert("Success", "Registration successful! Please login.");
      router.push("/");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>Create Account</Text>
        
        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          value={formData.email}
          onChangeText={(text) => setFormData({...formData, email: text})}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="Enter your email"
        />
        
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(text) => setFormData({...formData, name: text})}
          placeholder="Enter your full name"
        />
        
        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          value={formData.phone}
          onChangeText={(text) => setFormData({...formData, phone: text})}
          keyboardType="phone-pad"
          placeholder="Enter your phone number"
        />
        
        <Text style={styles.label}>Address</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.address}
          onChangeText={(text) => setFormData({...formData, address: text})}
          placeholder="Enter your address"
          multiline
          numberOfLines={3}
        />
        
        <Text style={styles.label}>I am a *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.role}
            onValueChange={(value) => setFormData({...formData, role: value})}
          >
            <Picker.Item label="Donor" value="donor" />
            <Picker.Item label="Hospital" value="hospital" />
          </Picker>
        </View>
        
        {formData.role === 'donor' && (
          <>
            <Text style={styles.label}>Blood Type *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.blood_type}
                onValueChange={(value) => setFormData({...formData, blood_type: value})}
              >
                {bloodTypes.map(type => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </>
        )}
        
        <Text style={styles.label}>Password *</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={formData.password}
          onChangeText={(text) => setFormData({...formData, password: text})}
          placeholder="Enter password (min 6 characters)"
        />
        
        <Text style={styles.label}>Confirm Password *</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={formData.confirmPassword}
          onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
          placeholder="Confirm your password"
        />
        
        {loading ? (
          <ActivityIndicator size="large" color="#d32f2f" />
        ) : (
          <Button title="Register" onPress={handleRegister} />
        )}
        
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/")}>
            <Text style={styles.loginLink}>Login here</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#d32f2f",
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },
  loginContainer: {
    marginTop: 30,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    fontSize: 16,
    color: "#666",
  },
  loginLink: {
    fontSize: 16,
    color: "#d32f2f",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});