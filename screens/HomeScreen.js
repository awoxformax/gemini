import { firebase } from '@react-native-firebase/app';
import crashlytics from '@react-native-firebase/crashlytics';
import analytics from '@react-native-firebase/analytics';
import React, { useState, useEffect, useRef, useCallback } from 'react'; 
import { StyleSheet, Text, View, TouchableOpacity, Image, ActivityIndicator, StatusBar, Button, Vibration, Platform, PermissionsAndroid } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios'; 
import messaging from '@react-native-firebase/messaging';
import { FlashList } from "@shopify/flash-list";
import { QueryClientProvider, useMutation } from '@tanstack/react-query';
import { queryClient } from '../queryClient';
import { useTheme } from "@/App/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ViewShot from 'react-native-view-shot';
import * as Sharing from "expo-sharing";
import LottieView from 'lottie-react-native';
import { useLanguage } from "@/LanguageContext";
import { Alert } from 'react-native';
if (__DEV__) {
  require("../ReactotronConfig");
}

const analyzeReceiptApi = async (base64Data) => {
  const cleanBase64 = base64Data ? base64Data.replace(/^data:image\/\w+;base64,/, "") : "";
  const response = await axios.post(  
    "https://gemini-production-2dcf.up.railway.app/analyze",
    { image: cleanBase64 }
  );

  const data = response.data;

  if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
    let textResult = data.candidates[0].content.parts[0].text.trim();

    if (textResult.startsWith("```")) {
      textResult = textResult.replace(/```json|```/g, "").trim();
    }

    const parsedData = JSON.parse(textResult);

    if (parsedData && Array.isArray(parsedData.products)) {
      return parsedData; 
    } else {
      throw new Error("not true format");
    }
  } else {
    throw new Error("not responding for AI");
  }
};

function MainApp() { 
  const { theme } = useTheme();
  const { t } = useLanguage();
  const colors = theme.colors;
  const [imagesList, setImagesList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  
  const viewShotRefs = useRef({});

  async function requestPermission() {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
    }
    await messaging().requestPermission();
  }

  async function getFCMToken() {
    const token = await messaging().getToken();
    console.log("FCM TOKEN:", token);
  }

  useEffect(() => {
    async function init() {
      await requestPermission();
      await getFCMToken();
    }
    init();
  }, []);
  useEffect(() => {
    if (analytics) {
      analytics()
        .logEvent('app_open_test')
        .then(() => console.log('EVENT GÖNDƏRİLDİ'))
        .catch(err => console.log('FIREBASE ERROR:', err));
    }
    console.log("Tətbiq uğurla açıldı!");
  }, []);

  const handleShare = async (id) => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        alert("Paylasma funksiyasi alinmadi.");
        return;
      }

      if (viewShotRefs.current[id]) {
        const uri = await viewShotRefs.current[id].capture();
        await Sharing.shareAsync(uri, {
          dialogTitle: "Skan Nəticəsini Paylaş",
          mimeType: "image/png",
        });
      }
    } catch (error) {
      console.log("Paylaşma xətası:", error);
    }
  };

  const { mutate: scanReceipt } = useMutation({
    mutationFn: ({ base64 }) => analyzeReceiptApi(base64),
    onMutate: async ({ id }) => {
      console.log(`[Gemini Request] Skan başlayır, ID: ${id}`);
    },
    onSuccess: async (data, variables) => {
      const avgOriginal = data.avg_original
        ? Number(data.avg_original).toFixed(2)
        : "0.00";

      const avgDiscounted = data.avg_discounted
        ? Number(data.avg_discounted).toFixed(2)
        : "0.00";

      setImagesList(prevList =>
        prevList.map(item =>
          item.id === variables.id
            ? {
                ...item,
                products: data.products,
                avgOriginal,
                avgDiscounted,
                loading: false,
              }
            : item
        )
      );

      try {
        const historyItem = {
          id: variables.id,
          image: variables.imageUri,
          avgOriginal,
          avgDiscounted,
          products: data.products,
          createdAt: new Date().toISOString(),
        };

        const oldHistory = await AsyncStorage.getItem("history");
        const history = oldHistory ? JSON.parse(oldHistory) : [];
        history.unshift(historyItem);
        await AsyncStorage.setItem("history", JSON.stringify(history));
      } catch (e) {
        console.log("History save error:", e);
      }
        
      Vibration.vibrate(600);
      console.log("Məlumatlar uğurla oxundu!");
    },
    onError: (error, variables) => {
      console.log("Sorğu zamanı xəta:", error);
      setImagesList(prevList => 
        prevList.map(item => item.id === variables.id ? {
          ...item,
          error: error.message || "Server Error",
          loading: false,
        } : item)
      );
    }
  });

  const onRefresh = () => {
    setRefreshing(true);
    setImagesList([]);
    setRefreshing(false); 
  };
  const processImages = useCallback((assets) => {
    const selectedImages = assets.map((asset, index) => ({
      id: Date.now().toString() + index,
      uri: asset.uri,
      base64: asset.base64,
      loading: true,
      products: [],
      avgOriginal: null,
      avgDiscounted: null,
      error: null,
    }));
  setImagesList(selectedImages);

  selectedImages.forEach((imgObj) => {
    scanReceipt({
      id: imgObj.id,
      base64: imgObj.base64,
      imageUri: imgObj.uri,
    });
  });
},[scanReceipt]);
const pickImage = useCallback(async () => {
  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: 'images',
    allowsEditing: false,
    quality: 1,
    base64: true,
    allowsMultipleSelection: true,
  });
  if (!result.canceled) {
      processImages(result.assets);
    }
  }, [processImages]);

  const takePhoto = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      alert("Kamera icazəsi verilməyib.");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      allowsEditing: false,
      quality: 1,
      base64: true,
    });

    if (!result.canceled) {
      processImages(result.assets);
    }
  }, [processImages]);

  const showImagePicker = useCallback(() => {
    Alert.alert(
      t.selectimage,
      t.wherepickphoto,
      [
        {
          text: "📷 Camera",
          onPress: takePhoto,
        },
        {
          text: "🖼️ Gallery",
          onPress: pickImage,
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  }, [takePhoto, pickImage, t]);


  return (
    <>
      <StatusBar
        barStyle={theme.mode === "dark" ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <FlashList
        data={imagesList}
        keyExtractor={(item) => item.id}
        estimatedItemSize={500}
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        ListHeaderComponent={
          <View style={{ alignItems: 'center', width: '100%' }}>
            <Text style={[styles.title, { color: colors.text }]}>{t?.Apptitle || "Receipt Analysis"}</Text>

            <Button
              title="Test Crash"
              color="red"
              onPress={() => {
                console.log("Məcburi native crash başladılır...");
                crashlytics().log("Düyməyə basıldı və tətbiq çökdürülür");
                crashlytics().crash();
              }}
            />

              <TouchableOpacity style={styles.button} onPress={showImagePicker}>
              <Text style={styles.buttonText}>{t?.Choose} {t?.from} {t?.Gallery}</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardOuterWrapper}>
            <ViewShot
              ref={(el) => (viewShotRefs.current[item.id] = el)}
              options={{ format: 'png', quality: 0.9 }}
              style={{ backgroundColor: colors.surface }}
            >
              <View style={styles.imageCard}>
                <Image source={{ uri: item.uri }} style={styles.image} />
                  {item.loading && (
                    <View style={styles.loadingContainer}>
                      <LottieView
                        source={require('assets/loading.json')} 
                        autoPlay
                        loop
                        style={{ width: 80, height: 80 }} 
                      />
                      <Text style={styles.loadingText}>{t.Scanning} {t.receipt}...</Text>
                    </View>
                  )}

                {item.error && !item.loading && (
                  <Text style={styles.errorText}>{t.Error}: {item.error}</Text>
                )}

                {!item.loading && item.products.length > 0 && (
                  <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                      <Text style={styles.headerCellCode}>{t.Code}</Text>
                      <Text style={styles.headerCellName}>{t.Product}</Text>
                      <Text style={styles.headerCellPrice}>{t.Price}</Text>
                      <Text style={styles.headerCellDiscount}>D/P</Text>
                    </View>

                    {item.products.map((prod, pIndex) => (
                      <View key={pIndex} style={styles.tableRow}>
                        <Text style={styles.cellCode} numberOfLines={1} adjustsFontSizeToFit>
                          {prod.code}
                        </Text>
                        <Text style={styles.cellName} numberOfLines={1}>
                          {prod.name}
                        </Text>
                        <Text style={styles.cellOriginalPrice}>${prod.original_price}</Text>
                        <Text style={styles.cellDiscountedPrice}>${prod.discounted_price}</Text>
                      </View>
                    ))}

                    <View style={styles.resultContainer}>
                      <View style={styles.resultRow}>
                        <Text style={styles.resultText}>{t.Original} {t.prices} {t.avg}:</Text>
                        <Text style={styles.resultValueOriginal}>$ {item.avgOriginal}</Text>
                      </View>
                      
                      <View style={styles.resultRowWithShare}>
                        <View>
                          <Text style={styles.resultText}>{t.Discount} {t.price} {t.avg}:</Text>
                          <Text style={styles.resultValueDiscounted}>$ {item.avgDiscounted}</Text>
                        </View>
                        <View style={styles.versionContainer}>
                        </View>
                        <TouchableOpacity 
                          style={styles.shareBtn} 
                          onPress={() => handleShare(item.id)}
                        >
                          <FontAwesome name="share" size={24} color="#10B981" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </ViewShot>
          </View>
        )}
      />
    </>
  );
}


export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainApp />
    </QueryClientProvider>
  );
}


const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: { 
    paddingVertical: 50,
    backgroundColor : '#121212',
    padding: 16,
    flexGrow: 1,
    width: '100%'
    
  },
  resultRowWithShare: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 10,
},

shareBtn: {
  padding: 10,
},
  title: { 
    fontSize: 26, 
    fontWeight: '800', 
    marginBottom: 28, 
    color: '#FFFFFF',
    letterSpacing: 0.5
  },
  button: { 
    backgroundColor: '#6366F1', 
    paddingVertical: 16, 
    borderRadius: 12, 
    marginBottom: 30, 
    width: '95%', 
    alignItems: 'center',
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '700',
    letterSpacing: 0.3
  },
  imageCard: {
    backgroundColor: '#1E1E1E', 
    borderRadius: 16,
    padding: 16,
    marginBottom: 25,
    width: '100%',
    alignItems: 'center',
    borderLeftWidth: 5,
    borderLeftColor: '#6366F1',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 2,
  },
  image: { 
    width: '100%', 
    height: 220, 
    resizeMode: 'contain', 
    borderRadius: 12, 
    marginBottom: 20, 
    borderWidth: 1, 
    borderColor: '#333333',
    backgroundColor: '#262626'
  },
  loadingContainer: { 
    flexDirection: 'row',
    alignItems: 'center', 
    marginVertical: 20,
    backgroundColor: '#2A2A2A',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20
  },
  loadingText: { 
    marginLeft: 10, 
    color: '#E5E7EB', 
    fontSize: 14,
    fontWeight: '500'
  },
  errorText: {
    color: '#EF4444',
    fontWeight: '600',
    marginVertical: 12,
    fontSize: 14
  },
  tableContainer: {
    width: '100%',
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#2D2D2D',
    paddingBottom: 10,
    marginBottom: 10,
    gap: 10
  },
  headerCellCode: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#9CA3AF', 
    flex: 1,
  },
  headerCellName: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#9CA3AF', 
    flex: 1
  },
  headerCellPrice: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#9CA3AF', 
    flex: 1, 
  },
  headerCellDiscount: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#9CA3AF', 
    flex: 1,   
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    alignItems: 'center',
    gap: 10,
  },
  cellCode: { 
    fontSize: 13, 
    color: '#6B7280', 
    flex: 1, 
  },
  cellName: { 
    fontSize: 13, 
    color: '#E5E7EB', 
    fontWeight: '500', 
    flex: 1, 
  },
  cellOriginalPrice: { 
    fontSize: 13, 
    flex: 1,  
    color: '#6B7280', 
    textDecorationLine: 'line-through',
  },
  cellDiscountedPrice: { 
    fontSize: 14, 
    flex: 1, 
    color: '#10B981', 
    fontWeight: '700' 
  },
  resultContainer: { 
    marginTop: 20, 
    backgroundColor: '#262626', 
    padding: 16, 
    borderRadius: 12, 
    width: '100%',
    borderWidth: 1,
    borderColor: '#333333'
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6
  },
  resultText: { 
    fontSize: 14, 
    color: '#D1D5DB', 
    fontWeight: '600' 
  },
  resultValueOriginal: { 
    fontSize: 15, 
    fontWeight: '600', 
    color: '#6B7280', 
  },
  resultValueDiscounted: { 
    fontSize: 18, 
    fontWeight: '800', 
    color: '#10B981', 
  }
});