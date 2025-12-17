package com.dhrumil09.teamsync // Replace with your package name

import android.content.Context
import android.telephony.PhoneStateListener
import android.telephony.TelephonyManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class CallStateModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    private val telephonyManager: TelephonyManager = reactContext.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
    private var phoneStateListener: CustomPhoneStateListener? = null
    private val reactContext: ReactApplicationContext = reactContext

    override fun getName(): String {
        return "CallStateModule"
    }

    @ReactMethod
    fun startListening() {
        phoneStateListener = CustomPhoneStateListener(reactContext)
        telephonyManager.listen(phoneStateListener, PhoneStateListener.LISTEN_CALL_STATE)
    }

    @ReactMethod
    fun stopListening() {
        phoneStateListener?.let {
            telephonyManager.listen(it, PhoneStateListener.LISTEN_NONE)
            phoneStateListener = null
        }
    }
}

class CustomPhoneStateListener(private val reactContext: ReactApplicationContext) : PhoneStateListener() {
    override fun onCallStateChanged(state: Int, phoneNumber: String?) {
        val event = when (state) {
            TelephonyManager.CALL_STATE_IDLE -> "Disconnected"
            TelephonyManager.CALL_STATE_OFFHOOK -> "Connected"
            TelephonyManager.CALL_STATE_RINGING -> "Incoming"
            else -> "Unknown"
        }
        sendEvent(event, phoneNumber ?: "")
    }

    private fun sendEvent(event: String, phoneNumber: String) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("CallStateChanged", "$event|$phoneNumber")
    }
}