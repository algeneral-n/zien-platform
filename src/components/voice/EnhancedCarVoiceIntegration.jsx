import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import VoiceToVoiceEngine from "./VoiceToVoiceEngine";
import MultiIntentProcessor from "../rare/MultiIntentProcessor";

/**
 * تكامل صوتي محسّن للسيارة - يفهم الأوامر المعقدة
 */
export default class EnhancedCarVoiceIntegration {
  static async processCarCommand(command, context) {
    const { userEmail, language, currentLocation, map } = context;

    try {
      // 1. تحليل المشاعر
      const sentiment = await VoiceToVoiceEngine.analyzeSentiment(command);
      console.log('😊 Sentiment detected:', sentiment);

      // 2. تحليل النوايا المتعددة
      const multiIntentAnalysis = await MultiIntentProcessor.analyzeMultipleIntents(command);
      console.log('🎯 Multi-intent analysis:', multiIntentAnalysis);

      // 3. معالجة أوامر السيارة الخاصة
      const carCommands = this.extractCarCommands(command, language);
      
      // 4. تنفيذ الأوامر
      const results = [];

      // تنفيذ أوامر السيارة
      for (const carCmd of carCommands) {
        const result = await this.executeCarControl(carCmd, userEmail);
        results.push(result);
      }

      // تنفيذ النوايا الأخرى
      if (multiIntentAnalysis.hasMultipleIntents) {
        const execution = await MultiIntentProcessor.executeMultipleIntents(
          multiIntentAnalysis,
          { ...context, sentiment }
        );
        results.push(...execution.results);
      }

      // 5. توليد رد بناءً على المشاعر
      const response = this.generateEmotionalResponse(
        multiIntentAnalysis.combinedResponse || this.buildResponse(results, language),
        sentiment,
        language
      );

      // 6. النطق بالرد
      await VoiceToVoiceEngine.speak(response, language, sentiment);

      return {
        success: true,
        results,
        sentiment,
        multiIntent: multiIntentAnalysis,
        response
      };

    } catch (error) {
      console.error('Enhanced car voice error:', error);
      const errorMsg = language === 'ar' ? 'عذراً، حدث خطأ' : 'Sorry, an error occurred';
      await VoiceToVoiceEngine.speak(errorMsg, language);
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * استخراج أوامر السيارة من النص
   */
  static extractCarCommands(text, language) {
    const commands = [];
    const lowerText = text.toLowerCase();

    // أوامر التكييف
    if (lowerText.includes('تكييف') || lowerText.includes('ac') || lowerText.includes('مكيف')) {
      if (lowerText.includes('شغل') || lowerText.includes('on')) {
        commands.push({ type: 'ac', action: 'on', value: 22 });
      } else if (lowerText.includes('اطفي') || lowerText.includes('off')) {
        commands.push({ type: 'ac', action: 'off' });
      } else {
        // استخراج درجة الحرارة
        const tempMatch = lowerText.match(/(\d+)\s*(?:درجة|degree|°)/);
        if (tempMatch) {
          commands.push({ type: 'ac', action: 'set_temp', value: parseInt(tempMatch[1]) });
        }
      }
    }

    // أوامر النوافذ
    if (lowerText.includes('نافذ') || lowerText.includes('window') || lowerText.includes('شباك')) {
      if (lowerText.includes('افتح') || lowerText.includes('open')) {
        commands.push({ type: 'windows', action: 'open' });
      } else if (lowerText.includes('اسكر') || lowerText.includes('close') || lowerText.includes('اقفل')) {
        commands.push({ type: 'windows', action: 'close' });
      }
    }

    // أوامر الأبواب
    if (lowerText.includes('باب') || lowerText.includes('door')) {
      if (lowerText.includes('قفل') || lowerText.includes('lock') || lowerText.includes('اقفل')) {
        commands.push({ type: 'doors', action: 'lock' });
      } else if (lowerText.includes('افتح') || lowerText.includes('unlock')) {
        commands.push({ type: 'doors', action: 'unlock' });
      }
    }

    // أوامر المحرك
    if (lowerText.includes('محرك') || lowerText.includes('engine')) {
      if (lowerText.includes('شغل') || lowerText.includes('start')) {
        commands.push({ type: 'engine', action: 'start' });
      } else if (lowerText.includes('اطفي') || lowerText.includes('stop')) {
        commands.push({ type: 'engine', action: 'stop' });
      }
    }

    // أوامر المروحة
    if (lowerText.includes('مروحة') || lowerText.includes('fan')) {
      const speedMatch = lowerText.match(/(?:سرعة|speed)\s*(\d+)/);
      if (speedMatch) {
        commands.push({ type: 'fan', action: 'set_speed', value: parseInt(speedMatch[1]) });
      }
    }

    return commands;
  }

  /**
   * تنفيذ أمر التحكم بالسيارة
   */
  static async executeCarControl(command, userEmail) {
    try {
      const vehicleStatuses = await base44.entities.VehicleStatus.filter({ user_email: userEmail });
      
      let status = vehicleStatuses.length > 0 ? vehicleStatuses[0] : null;
      
      const updates = {};

      switch (command.type) {
        case 'ac':
          if (command.action === 'on') {
            updates.ac_status = 'on';
            updates.ac_temp = command.value || 22;
          } else if (command.action === 'off') {
            updates.ac_status = 'off';
          } else if (command.action === 'set_temp') {
            updates.ac_temp = command.value;
          }
          break;

        case 'windows':
          updates.windows_status = {
            front_left: command.action,
            front_right: command.action,
            rear_left: command.action,
            rear_right: command.action
          };
          break;

        case 'doors':
          updates.doors_status = {
            front_left: command.action === 'lock' ? 'locked' : 'unlocked',
            front_right: command.action === 'lock' ? 'locked' : 'unlocked',
            rear_left: command.action === 'lock' ? 'locked' : 'unlocked',
            rear_right: command.action === 'lock' ? 'locked' : 'unlocked'
          };
          break;

        case 'engine':
          updates.engine_status = command.action === 'start' ? 'running' : 'stopped';
          break;

        case 'fan':
          updates.fan_speed = command.value || 2;
          break;
      }

      if (status) {
        await base44.entities.VehicleStatus.update(status.id, updates);
      } else {
        await base44.entities.VehicleStatus.create({
          user_email: userEmail,
          ...updates
        });
      }

      return {
        success: true,
        type: command.type,
        action: command.action,
        message: this.getCarCommandMessage(command)
      };

    } catch (error) {
      console.error('Car control error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * رسائل أوامر السيارة
   */
  static getCarCommandMessage(command) {
    const messages = {
      ar: {
        ac_on: 'تم تشغيل التكييف',
        ac_off: 'تم إطفاء التكييف',
        ac_set_temp: `تم ضبط الحرارة على ${command.value}°`,
        windows_open: 'تم فتح النوافذ',
        windows_close: 'تم إغلاق النوافذ',
        doors_lock: 'تم قفل الأبواب',
        doors_unlock: 'تم فتح الأبواب',
        engine_start: 'تم تشغيل المحرك',
        engine_stop: 'تم إيقاف المحرك',
        fan_set_speed: `تم ضبط المروحة على السرعة ${command.value}`
      },
      en: {
        ac_on: 'AC turned on',
        ac_off: 'AC turned off',
        ac_set_temp: `Temperature set to ${command.value}°`,
        windows_open: 'Windows opened',
        windows_close: 'Windows closed',
        doors_lock: 'Doors locked',
        doors_unlock: 'Doors unlocked',
        engine_start: 'Engine started',
        engine_stop: 'Engine stopped',
        fan_set_speed: `Fan speed set to ${command.value}`
      }
    };

    const key = `${command.type}_${command.action}`;
    return messages.ar[key] || 'تم التنفيذ';
  }

  /**
   * بناء رد من النتائج
   */
  static buildResponse(results, language) {
    const successful = results.filter(r => r.success);
    
    if (successful.length === 0) {
      return language === 'ar' ? 'عذراً، فشل تنفيذ الأوامر' : 'Sorry, commands failed';
    }

    const messages = successful.map(r => r.message).join('. ');
    return messages;
  }

  /**
   * توليد رد عاطفي بناءً على المشاعر
   */
  static generateEmotionalResponse(baseResponse, sentiment, language) {
    if (!sentiment || !sentiment.primary_emotion) {
      return baseResponse;
    }

    const emotionalPrefixes = {
      ar: {
        happy: ['تمام! 😊', 'على راحتك! 🎉', 'حاضر بكل سرور! ✨'],
        sad: ['ان شاء الله أكون ساعدتك 💙', 'حاضر، خليك مرتاح', 'تمام، كل شي تمام؟'],
        angry: ['تمام، هادي أعصابك 🌿', 'حاضر فوراً', 'تمام، خل بالك'],
        neutral: ['حاضر', 'تمام', 'أوك'],
        excited: ['يلا بينا! 🚀', 'خلاص! 🎊', 'على طول! ⚡']
      },
      en: {
        happy: ['Sure thing! 😊', 'Absolutely! 🎉', 'With pleasure! ✨'],
        sad: ['I hope this helps 💙', 'Done, take care', 'Okay, everything alright?'],
        angry: ['Done immediately', 'Right away', 'Okay, stay calm'],
        neutral: ['Done', 'Okay', 'Sure'],
        excited: ["Let's go! 🚀", 'Awesome! 🎊', 'Right on! ⚡']
      }
    };

    const prefixes = emotionalPrefixes[language] || emotionalPrefixes.ar;
    const emotionPrefixes = prefixes[sentiment.primary_emotion] || prefixes.neutral;
    const randomPrefix = emotionPrefixes[Math.floor(Math.random() * emotionPrefixes.length)];

    return `${randomPrefix} ${baseResponse}`;
  }
}