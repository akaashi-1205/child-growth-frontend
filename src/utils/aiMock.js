// AI模拟功能工具

/**
 * 模拟AI健康解决方案
 * @param {Object} params - 参数对象
 * @param {string} params.childId - 儿童ID
 * @param {Object} params.childInfo - 儿童基本信息
 * @param {Object} params.growthRecord - 儿童生长记录
 * @param {Object} params.healthInfo - 儿童健康信息
 * @param {string} params.questionType - 问题类型
 * @param {string} params.questionContent - 问题内容
 * @returns {Promise<Object>} AI解决方案结果
 */
export const mockAISolution = async (params) => {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  const { childInfo, questionType, questionContent } = params
  
  // 根据不同问题类型生成不同的解决方案
  const solutionTemplates = {
    growth: {
      analysis: `根据您提供的信息，${childInfo.name}（${childInfo.age}岁，${childInfo.gender}）目前的生长发育情况...`,
      steps: [
        "合理安排饮食，保证营养均衡",
        "增加户外活动时间，每天至少1小时",
        "保证充足的睡眠，每天睡眠10-12小时",
        "定期监测身高体重变化，记录生长曲线"
      ],
      precautions: [
        "避免过度进补，防止性早熟",
        "注意保持正确的坐姿和站姿",
        "避免长时间使用电子产品"
      ]
    },
    nutrition: {
      analysis: `针对${childInfo.name}（${childInfo.age}岁）的营养问题，我们建议...`,
      steps: [
        "保证每天摄入5种以上的蔬菜和水果",
        "适量增加优质蛋白质的摄入（鱼、肉、蛋、奶）",
        "控制糖分和盐分的摄入量",
        "培养良好的饮食习惯，避免挑食偏食"
      ],
      precautions: [
        "避免食用过多的加工食品",
        "注意饮食卫生，预防肠道感染",
        "根据年龄阶段调整食物的形状和软硬度"
      ]
    },
    disease: {
      analysis: `对于${childInfo.name}的健康问题，我们需要关注以下几点...`,
      steps: [
        "注意观察症状变化，如持续加重及时就医",
        "保持充足的休息，避免过度劳累",
        "按照医生建议使用药物",
        "加强护理，保持环境清洁卫生"
      ],
      precautions: [
        "避免自行用药，特别是抗生素类药物",
        "注意隔离，避免交叉感染",
        "恢复期注意补充营养，增强免疫力"
      ]
    },
    behavior: {
      analysis: `根据您描述的情况，${childInfo.name}的行为问题可能与以下因素有关...`,
      steps: [
        "建立规律的生活作息，提供稳定的生活环境",
        "采用积极的鼓励和引导方式，避免过度批评",
        "多与孩子沟通交流，了解其内心想法",
        "适当设定规则，培养良好的行为习惯"
      ],
      precautions: [
        "避免使用暴力或威胁的方式教育孩子",
        "注意观察孩子的情绪变化，及时进行心理疏导",
        "家庭成员保持一致的教育方式"
      ]
    },
    psychology: {
      analysis: `关于${childInfo.name}的心理问题，我们建议从以下方面入手...`,
      steps: [
        "给予孩子足够的安全感和陪伴",
        "培养孩子的自信心和独立性",
        "鼓励孩子表达自己的情感和想法",
        "创造积极向上的家庭氛围"
      ],
      precautions: [
        "避免过度保护或过度限制孩子的行为",
        "注意观察孩子的社交情况，及时干预异常行为",
        "如有必要，寻求专业心理咨询师的帮助"
      ]
    }
  }
  
  // 基础模板
  const baseTemplate = solutionTemplates[questionType] || solutionTemplates.growth
  
  // 考虑过敏史等健康信息
  if (childInfo.allergies && childInfo.allergies.length > 0) {
    const allergies = childInfo.allergies.join('、')
    baseTemplate.steps.push(`注意避免接触过敏原：${allergies}`)
    baseTemplate.precautions.push(`如果出现过敏反应，应立即停止接触过敏原并及时就医`)
  }
  
  return {
    ...baseTemplate,
    // 根据具体问题内容进行个性化调整
    analysis: baseTemplate.analysis + `\n\n您的问题：${questionContent}\n\n我们分析认为，这可能与孩子的饮食、睡眠、活动等方面有关。`
  }
}

/**
 * 模拟AI身高体重预测
 * @param {Object} params - 参数对象
 * @param {string} params.childId - 儿童ID
 * @param {Object} params.childInfo - 儿童基本信息
 * @param {number} params.fatherHeight - 父亲身高
 * @param {number} params.motherHeight - 母亲身高
 * @param {number} params.targetAge - 预测年龄
 * @param {string} params.nutritionStatus - 营养状况
 * @param {string} params.exerciseLevel - 运动情况
 * @returns {Promise<Object>} 身高体重预测结果
 */
export const mockGrowthPrediction = async (params) => {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const { childInfo, fatherHeight, motherHeight, targetAge, nutritionStatus, exerciseLevel } = params
  
  // 基础身高预测（基于遗传因素）
  let baseHeightPrediction
  if (childInfo.gender === '男') {
    // 男孩遗传身高公式：(父亲身高 + 母亲身高 + 13) / 2 ± 5
    baseHeightPrediction = (fatherHeight + motherHeight + 13) / 2
  } else {
    // 女孩遗传身高公式：(父亲身高 + 母亲身高 - 13) / 2 ± 5
    baseHeightPrediction = (fatherHeight + motherHeight - 13) / 2
  }
  
  // 年龄因子：当前年龄到预测年龄的增长空间
  const ageDifference = targetAge - childInfo.age
  const ageFactor = ageDifference * 5 // 假设每年平均增长5cm
  
  // 营养状况因子（-5到+5cm）
  const nutritionFactors = {
    good: 3,
    normal: 0,
    poor: -3
  }
  const nutritionFactor = nutritionFactors[nutritionStatus] || 0
  
  // 运动情况因子（-3到+3cm）
  const exerciseFactors = {
    active: 2,
    moderate: 0,
    inactive: -2
  }
  const exerciseFactor = exerciseFactors[exerciseLevel] || 0
  
  // 计算最终身高预测
  const heightPrediction = baseHeightPrediction + ageFactor + nutritionFactor + exerciseFactor
  
  // 体重预测（基于身高和BMI）
  const bmiBase = childInfo.gender === '男' ? 22 : 21 // 基础BMI值
  const weightPrediction = bmiBase * Math.pow(heightPrediction / 100, 2)
  
  // 影响因素分析
  const factors = [
    { name: '遗传因素', impact: 60 + Math.floor(Math.random() * 10) },
    { name: '营养状况', impact: nutritionFactor + 30 },
    { name: '运动情况', impact: exerciseFactor + 25 },
    { name: '睡眠质量', impact: 20 + Math.floor(Math.random() * 10) },
    { name: '生活环境', impact: 15 + Math.floor(Math.random() * 10) }
  ]
  
  // 成长建议
  const advice = [
    `根据预测，${childInfo.name}在${targetAge}岁时的身高预计为${heightPrediction.toFixed(0)}cm，体重预计为${weightPrediction.toFixed(1)}kg`,
    "保持均衡的饮食，确保摄入足够的蛋白质、钙和维生素",
    "保证每天至少1小时的户外运动，如篮球、跳绳等有助于身高增长的运动",
    "确保充足的睡眠，每天睡眠时间不少于8-10小时",
    "定期监测身高体重变化，记录生长曲线",
    "避免过度使用电子产品，保持良好的坐姿和站姿"
  ]
  
  // 根据营养状况添加个性化建议
  if (nutritionStatus === 'good') {
    advice.push("继续保持良好的饮食习惯，注意营养均衡")
  } else if (nutritionStatus === 'poor') {
    advice.push("需要加强营养摄入，增加优质蛋白质和钙质的补充")
  }
  
  // 根据运动情况添加个性化建议
  if (exerciseLevel === 'active') {
    advice.push("继续保持活跃的运动状态，有助于身高增长和身体健康")
  } else if (exerciseLevel === 'inactive') {
    advice.push("建议增加运动量，适当的运动有助于促进生长激素的分泌")
  }
  
  return {
    heightPrediction: heightPrediction.toFixed(0),
    weightPrediction: weightPrediction.toFixed(1),
    bmiPrediction: bmiBase.toFixed(1),
    factors,
    advice
  }
}

/**
 * 生成模拟的生长曲线数据
 * @param {Object} params - 参数对象
 * @param {number} params.currentAge - 当前年龄
 * @param {number} params.currentHeight - 当前身高
 * @param {number} params.currentWeight - 当前体重
 * @param {string} params.gender - 性别
 * @returns {Object} 生长曲线数据
 */
export const generateGrowthCurveData = (params) => {
  const { currentAge, currentHeight, currentWeight, gender } = params
  
  // 生成过去6个月的历史数据
  const historyData = []
  for (let i = 5; i >= 0; i--) {
    const monthsAgo = i + 1
    const age = currentAge - monthsAgo / 12
    
    // 模拟身高体重变化
    const heightChange = monthsAgo * 0.5 // 平均每月增长0.5cm
    const weightChange = monthsAgo * 0.1 // 平均每月增长0.1kg
    
    historyData.push({
      age: age.toFixed(1),
      height: (currentHeight - heightChange).toFixed(1),
      weight: (currentWeight - weightChange).toFixed(1),
      bmi: ( (currentWeight - weightChange) / Math.pow( (currentHeight - heightChange) / 100, 2 ) ).toFixed(1),
      date: new Date(Date.now() - monthsAgo * 30 * 24 * 60 * 60 * 1000).toISOString()
    })
  }
  
  // 生成未来预测数据
  const predictionData = []
  for (let i = 1; i <= 12; i++) {
    const monthsLater = i
    const age = currentAge + monthsLater / 12
    
    // 模拟身高体重变化
    const heightChange = monthsLater * 0.6 // 平均每月增长0.6cm
    const weightChange = monthsLater * 0.15 // 平均每月增长0.15kg
    
    predictionData.push({
      age: age.toFixed(1),
      height: (currentHeight + heightChange).toFixed(1),
      weight: (currentWeight + weightChange).toFixed(1),
      bmi: ( (currentWeight + weightChange) / Math.pow( (currentHeight + heightChange) / 100, 2 ) ).toFixed(1),
      date: new Date(Date.now() + monthsLater * 30 * 24 * 60 * 60 * 1000).toISOString(),
      isPrediction: true
    })
  }
  
  // 合并数据
  const allData = [...historyData, {
    age: currentAge.toFixed(1),
    height: currentHeight.toFixed(1),
    weight: currentWeight.toFixed(1),
    bmi: (currentWeight / Math.pow(currentHeight / 100, 2)).toFixed(1),
    date: new Date().toISOString(),
    isCurrent: true
  }, ...predictionData]
  
  // 生成标准生长曲线（简化版本）
  const standardCurve = {
    height: {
      p3: [],
      p50: [],
      p97: []
    },
    weight: {
      p3: [],
      p50: [],
      p97: []
    }
  }
  
  // 填充标准曲线数据（基于年龄）
  allData.forEach(point => {
    const age = parseFloat(point.age)
    
    // 标准身高（简化模型）
    const baseHeight = gender === '男' ? 75 + age * 6 : 74 + age * 6
    standardCurve.height.p3.push( (baseHeight - 8).toFixed(1) )
    standardCurve.height.p50.push( baseHeight.toFixed(1) )
    standardCurve.height.p97.push( (baseHeight + 8).toFixed(1) )
    
    // 标准体重（简化模型）
    const baseWeight = gender === '男' ? 10 + age * 2 : 9.5 + age * 2
    standardCurve.weight.p3.push( (baseWeight - 3).toFixed(1) )
    standardCurve.weight.p50.push( baseWeight.toFixed(1) )
    standardCurve.weight.p97.push( (baseWeight + 3).toFixed(1) )
  })
  
  return {
    data: allData,
    standardCurve
  }
}