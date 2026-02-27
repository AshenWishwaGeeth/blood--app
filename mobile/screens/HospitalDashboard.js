import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, RefreshControl, Alert, TextInput,
  Modal
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "./context/AuthContext";  // Change this line
import axios from "axios";
import { Picker } from '@react-native-picker/picker';

export default function HospitalDashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newRequest, setNewRequest] = useState({
    patient_name: "",
    blood_type: "A+",
    units: "1",
    urgency: "normal"
  });

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [requestsRes, donorsRes] = await Promise.all([
        axios.get("http://192.168.1.10:5000/api/hospital/requests"),
        axios.get("http://192.168.1.10:5000/api/hospital/donors")
      ]);
      
      setRequests(requestsRes.data.slice(0, 3));
      setDonors(donorsRes.data.slice(0, 3));
    } catch (error) {
      Alert.alert("Error", "Failed to load data");
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const createRequest = async () => {
    if (!newRequest.blood_type || !newRequest.units) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      await axios.post("http://192.168.1.10:5000/api/hospital/create-request", newRequest);
      Alert.alert("Success", "Blood request created successfully");
      setModalVisible(false);
      setNewRequest({
        patient_name: "",
        blood_type: "A+",
        units: "1",
        urgency: "normal"
      });
      loadData();
    } catch (error) {
      Alert.alert("Error", "Failed to create request");
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency': return '#d32f2f';
      case 'urgent': return '#f57c00';
      default: return '#388e3c';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.hospital}>Hospital</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Overview</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{requests.length}</Text>
              <Text style={styles.statLabel}>Active Requests</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{donors.length}</Text>
              <Text style={styles.statLabel}>Donors Found</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Blood Requests</Text>
            <TouchableOpacity onPress={() => router.push("/hospital/requests")}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {requests.length === 0 ? (
            <Text style={styles.emptyText}>No blood requests yet</Text>
          ) : (
            requests.map((request) => (
              <TouchableOpacity 
                key={request.id} 
                style={styles.requestCard}
                onPress={() => router.push("/hospital/requests")}
              >
                <View style={styles.requestHeader}>
                  <Text style={styles.patientName}>
                    {request.patient_name || 'General Request'}
                  </Text>
                  <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(request.urgency) }]}>
                    <Text style={styles.urgencyText}>{request.urgency}</Text>
                  </View>
                </View>
                <View style={styles.requestDetails}>
                  <Text style={styles.bloodType}>{request.blood_type}</Text>
                  <Text style={styles.units}>{request.units} units</Text>
                  <View style={[styles.statusBadge, 
                    { backgroundColor: request.status === 'pending' ? '#ff9800' : '#4caf50' }]}>
                    <Text style={styles.statusText}>{request.status}</Text>
                  </View>
                </View>
                <Text style={styles.donorCount}>
                  {request.donor_count || 0} donor(s) accepted
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Donors</Text>
            <TouchableOpacity onPress={() => router.push("/hospital/requests")}>
              <Text style={styles.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {donors.length === 0 ? (
            <Text style={styles.emptyText}>No donors yet</Text>
          ) : (
            donors.map((donor) => (
              <View key={donor.id} style={styles.donorCard}>
                <View style={styles.donorInfo}>
                  <Text style={styles.donorName}>{donor.name}</Text>
                  <Text style={styles.donorBlood}>Blood Type: {donor.blood_type}</Text>
                  <Text style={styles.donorPhone}>Phone: {donor.phone}</Text>
                  <Text style={styles.donorDate}>
                    Donated: {new Date(donor.donation_date).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Blood Request</Text>
            
            <Text style={styles.label}>Patient Name</Text>
            <TextInput
              style={styles.input}
              value={newRequest.patient_name}
              onChangeText={(text) => setNewRequest({...newRequest, patient_name: text})}
              placeholder="Enter patient name"
            />
            
            <Text style={styles.label}>Blood Type *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={newRequest.blood_type}
                onValueChange={(value) => setNewRequest({...newRequest, blood_type: value})}
              >
                {bloodTypes.map(type => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
            
            <Text style={styles.label}>Units Needed *</Text>
            <TextInput
              style={styles.input}
              value={newRequest.units}
              onChangeText={(text) => setNewRequest({...newRequest, units: text})}
              keyboardType="numeric"
              placeholder="Enter number of units"
            />
            
            <Text style={styles.label}>Urgency</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={newRequest.urgency}
                onValueChange={(value) => setNewRequest({...newRequest, urgency: value})}
              >
                <Picker.Item label="Normal" value="normal" />
                <Picker.Item label="Urgent" value="urgent" />
                <Picker.Item label="Emergency" value="emergency" />
              </Picker>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.createButton]}
                onPress={createRequest}
              >
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#d32f2f",
    padding: 20,
    paddingTop: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcome: {
    color: "#fff",
    fontSize: 16,
    opacity: 0.9,
  },
  name: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  hospital: {
    color: "#fff",
    fontSize: 14,
    marginTop: 5,
  },
  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 10,
    borderRadius: 8,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 15,
  },
  statsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#d32f2f",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  seeAll: {
    color: "#d32f2f",
    fontWeight: "600",
  },
  requestCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 1,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  patientName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  urgencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  urgencyText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  requestDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  bloodType: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#d32f2f",
  },
  units: {
    color: "#666",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  donorCount: {
    fontSize: 12,
    color: "#999",
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    padding: 20,
  },
  donorCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  donorInfo: {
    flex: 1,
  },
  donorName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  donorBlood: {
    fontSize: 14,
    color: "#d32f2f",
    marginBottom: 3,
  },
  donorPhone: {
    fontSize: 14,
    color: "#666",
    marginBottom: 3,
  },
  donorDate: {
    fontSize: 12,
    color: "#999",
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#d32f2f",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  fabText: {
    fontSize: 30,
    color: "#fff",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "90%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#d32f2f",
  },
  label: {
    fontSize: 14,
    marginBottom: 5,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    padding: 10,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    overflow: 'hidden',
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
  },
  createButton: {
    backgroundColor: "#d32f2f",
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "600",
  },
  createButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});