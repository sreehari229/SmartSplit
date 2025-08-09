# SmartSplit Android App - Complete Implementation Guide

## Executive Summary

SmartSplit is a modern Android application designed to revolutionize bill splitting among friends and groups. Built with cutting-edge Android technologies including Jetpack Compose, ML Kit OCR, and MVI architecture, the app provides an intuitive, offline-first experience for managing shared expenses.

## Core Features Overview

### 1. Bill Creation & Management
- **Manual Entry**: Traditional form-based bill creation with line items
- **OCR Receipt Scanning**: ML Kit Text Recognition v2 for automatic receipt processing
- **Flexible Item Assignment**: Multi-select people assignment to individual line items
- **Persistent Storage**: Room database with full relationship mapping

### 2. Advanced Calculation Engine
- **Tax Handling**: Percentage or flat amount, with pro-rata or equal distribution
- **Discount Support**: Coupons and promotions with flexible allocation modes
- **Custom Rounding**: Round to nearest ₹1/₹5/₹10 with balanced distribution
- **Real-time Updates**: Instant recalculation as users modify assignments

### 3. People Management
- **Contact Integration**: Import from phone contacts or manual entry
- **Visual Identification**: Avatar colors and photos for easy recognition
- **Persistent Profiles**: Reusable people across multiple bills

### 4. Export & Sharing
- **Multiple Formats**: PDF, CSV, and WhatsApp-ready summaries
- **Per-person Breakdown**: Clear itemization of what each person owes
- **Payment Tracking**: Track who has paid and who still owes

## Technical Architecture

### Technology Stack
- **Language**: Kotlin 100%
- **UI Framework**: Jetpack Compose with Material 3
- **Architecture**: MVI (Model-View-Intent) pattern
- **Database**: Room SQLite with relationships
- **OCR**: ML Kit Text Recognition v2
- **Dependency Injection**: Hilt (Dagger)
- **Testing**: JUnit 5, MockK, Espresso
- **Build System**: Gradle Kotlin DSL

### Architecture Layers

#### 1. UI Layer (Jetpack Compose)
```kotlin
// Screen Composables
@Composable
fun BillsListScreen(
    state: BillsListState,
    onIntent: (BillsListIntent) -> Unit
)

@Composable
fun AddItemsScreen(
    state: AddItemsState,
    onIntent: (AddItemsIntent) -> Unit
)
```

#### 2. Presentation Layer (MVI ViewModels)
```kotlin
class BillViewModel @Inject constructor(
    private val billRepository: BillRepository,
    private val calculateSplitUseCase: CalculateSplitUseCase
) : ViewModel() {
    
    private val _state = MutableStateFlow(BillState())
    val state: StateFlow<BillState> = _state.asStateFlow()
    
    fun handleIntent(intent: BillIntent) {
        when (intent) {
            is BillIntent.AddItem -> addItem(intent.item)
            is BillIntent.AssignPerson -> assignPerson(intent.itemId, intent.personId)
            is BillIntent.CalculateSplit -> calculateSplit()
        }
    }
}
```

#### 3. Domain Layer (Use Cases)
```kotlin
class CalculateSplitUseCase @Inject constructor() {
    
    fun execute(
        items: List<Item>,
        assignments: Map<Long, List<Long>>,
        taxConfig: TaxConfig,
        discountConfig: DiscountConfig
    ): SplitResult {
        // Complex calculation logic
        return SplitResult(personBreakdowns, totalAmount)
    }
}
```

#### 4. Data Layer (Room Database)
```kotlin
@Entity(tableName = "bills")
data class BillEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val date: LocalDate,
    val subtotal: Double,
    val tax: Double,
    val discount: Double,
    val total: Double,
    val createdAt: LocalDateTime = LocalDateTime.now()
)

@Entity(
    tableName = "item_person_cross_ref",
    primaryKeys = ["itemId", "personId"],
    foreignKeys = [
        ForeignKey(
            entity = ItemEntity::class,
            parentColumns = ["id"],
            childColumns = ["itemId"],
            onDelete = ForeignKey.CASCADE
        ),
        ForeignKey(
            entity = PersonEntity::class,
            parentColumns = ["id"],
            childColumns = ["personId"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
data class ItemPersonCrossRef(
    val itemId: Long,
    val personId: Long
)
```

## Implementation Roadmap

### Phase 1: Core Infrastructure (Weeks 1-3)
1. **Project Setup**
   - Configure Gradle with Kotlin DSL
   - Set up Hilt dependency injection
   - Create base MVI architecture components

2. **Database Layer**
   - Design Room entities and relationships
   - Implement DAOs with complex queries
   - Set up database migrations

3. **Basic UI Structure**
   - Create Compose navigation graph
   - Implement Material 3 theming
   - Build basic screen layouts

### Phase 2: Bill Management (Weeks 4-6)
1. **Bill Creation**
   - Manual bill entry forms
   - Item management with CRUD operations
   - Basic validation and error handling

2. **People Management**
   - Person creation and editing
   - Contact integration
   - Avatar color selection

3. **Item Assignment**
   - Multi-select person assignment UI
   - Real-time assignment tracking
   - Visual assignment indicators

### Phase 3: OCR Integration (Weeks 7-8)
1. **ML Kit Integration**
   - Camera permission handling
   - Text recognition implementation
   - Receipt parsing algorithms

2. **OCR Processing**
   - Text preprocessing and cleaning
   - Line item extraction
   - Price and description parsing

### Phase 4: Calculation Engine (Weeks 9-10)
1. **Split Calculations**
   - Proportional split algorithm
   - Equal split implementation
   - Tax and discount allocation

2. **Advanced Features**
   - Custom rounding rules
   - Edge case handling
   - Real-time recalculation

### Phase 5: Export & Polish (Weeks 11-12)
1. **Export Features**
   - PDF generation
   - CSV export
   - WhatsApp sharing integration

2. **UI Polish**
   - Animations and transitions
   - Accessibility improvements
   - Performance optimizations

## Key Implementation Details

### OCR Receipt Processing
```kotlin
class ReceiptProcessor @Inject constructor() {
    
    suspend fun processReceipt(imageUri: Uri): List<LineItem> {
        val image = InputImage.fromFilePath(context, imageUri)
        val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        
        return suspendCoroutine { continuation ->
            recognizer.process(image)
                .addOnSuccessListener { visionText ->
                    val lineItems = parseReceiptText(visionText.text)
                    continuation.resume(lineItems)
                }
                .addOnFailureListener { exception ->
                    continuation.resumeWithException(exception)
                }
        }
    }
    
    private fun parseReceiptText(text: String): List<LineItem> {
        // Complex parsing logic using regex patterns
        val lines = text.split("\n")
        return lines.mapNotNull { line ->
            extractLineItem(line)
        }
    }
}
```

### Split Calculation Algorithm
```kotlin
class SplitCalculator {
    
    fun calculateProportionalSplit(
        items: List<Item>,
        assignments: Map<Long, List<Long>>,
        tax: Double,
        discount: Double
    ): Map<Long, PersonBreakdown> {
        
        val subtotal = items.sumOf { it.price * it.quantity }
        val personSubtotals = mutableMapOf<Long, Double>()
        
        // Calculate per-person subtotals
        assignments.forEach { (itemId, personIds) ->
            val item = items.find { it.id == itemId } ?: return@forEach
            val itemTotal = item.price * item.quantity
            val perPersonAmount = itemTotal / personIds.size
            
            personIds.forEach { personId ->
                personSubtotals[personId] = 
                    personSubtotals.getOrDefault(personId, 0.0) + perPersonAmount
            }
        }
        
        // Allocate tax and discount proportionally
        return personSubtotals.mapValues { (personId, subtotal) ->
            val proportion = subtotal / subtotal
            val personTax = tax * proportion
            val personDiscount = discount * proportion
            val finalAmount = subtotal + personTax - personDiscount
            
            PersonBreakdown(
                personId = personId,
                subtotal = subtotal,
                tax = personTax,
                discount = personDiscount,
                total = finalAmount
            )
        }
    }
}
```

### Testing Strategy
```kotlin
@RunWith(MockKAndroidJUnitRunner::class)
class CalculateSplitUseCaseTest {
    
    @Test
    fun `calculate proportional split with tax and discount`() {
        // Given
        val items = listOf(
            Item(1, "Pizza", 20.0, 1),
            Item(2, "Drinks", 10.0, 2)
        )
        val assignments = mapOf(
            1L to listOf(1L, 2L), // Pizza split between person 1 and 2
            2L to listOf(1L) // Drinks for person 1 only
        )
        val taxConfig = TaxConfig(TaxType.PERCENTAGE, 0.1, AllocationMode.PROPORTIONAL)
        val discountConfig = DiscountConfig(DiscountType.AMOUNT, 5.0, AllocationMode.PROPORTIONAL)
        
        // When
        val result = calculateSplitUseCase.execute(items, assignments, taxConfig, discountConfig)
        
        // Then
        assertThat(result.personBreakdowns[1L]?.total).isEqualTo(22.5) // Person 1: (10+20)*1.1-2.5
        assertThat(result.personBreakdowns[2L]?.total).isEqualTo(9.5)  // Person 2: 10*1.1-2.5
    }
}
```

## Performance Considerations

### Memory Management
- Use `StateFlow` for reactive state management
- Implement proper lifecycle awareness in ViewModels
- Lazy load large datasets and images

### Database Optimization
- Create proper indices for frequent queries
- Use Room's `@Transaction` for complex operations
- Implement database pagination for large bill lists

### UI Performance
- Use Compose's `LazyColumn` for large lists
- Implement proper state hoisting
- Minimize recomposition with stable classes

## Security & Privacy

### Data Protection
- All data stored locally using Room database
- No cloud synchronization by default
- Secure handling of contact permissions

### Privacy Compliance
- GDPR-style data deletion capabilities
- Clear privacy policy for OCR processing
- Optional contact import with user consent

## Deployment & Distribution

### Build Configuration
```kotlin
// build.gradle.kts (app level)
android {
    compileSdk = 34
    
    defaultConfig {
        applicationId = "com.smartsplit.app"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }
    
    buildFeatures {
        compose = true
    }
    
    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.4"
    }
}

dependencies {
    implementation("androidx.compose.material3:material3:1.1.2")
    implementation("androidx.room:room-runtime:2.6.0")
    implementation("com.google.mlkit:text-recognition:16.0.0")
    implementation("com.google.dagger:hilt-android:2.48")
    // ... other dependencies
}
```

### Release Strategy
1. **Alpha Testing**: Internal team testing (Weeks 11-12)
2. **Beta Release**: Limited user group (Weeks 13-14)
3. **Production Release**: Google Play Store (Week 15)

## Success Metrics

### Technical KPIs
- App startup time < 2 seconds
- OCR processing time < 5 seconds per receipt
- 99%+ crash-free sessions
- Memory usage < 100MB during normal operation

### User Experience KPIs
- Bill creation completion rate > 90%
- OCR accuracy rate > 85%
- User retention rate > 70% after 30 days
- Average session duration > 3 minutes

## Risk Mitigation

### Technical Risks
- **OCR Accuracy**: Implement fallback manual editing for all OCR results
- **Performance Issues**: Comprehensive testing on mid-range devices
- **Database Corruption**: Implement automatic backup and recovery

### Business Risks
- **Competition**: Focus on unique OCR and rounding features
- **User Adoption**: Comprehensive onboarding and tutorial system
- **Platform Changes**: Stay updated with Android SDK changes

## Conclusion

SmartSplit represents a significant advancement in mobile bill-splitting applications, combining modern Android development practices with intelligent OCR technology. The offline-first architecture ensures reliability, while the MVI pattern provides maintainable and testable code.

The comprehensive feature set, from receipt scanning to advanced calculation algorithms, positions SmartSplit as a premium solution in the expense-sharing market. With careful implementation following this guide, the app will deliver an exceptional user experience while maintaining high technical standards.

## Next Steps

1. **Team Assembly**: Recruit Android developers with Kotlin/Compose experience
2. **Development Environment**: Set up CI/CD pipelines and testing infrastructure
3. **Design System**: Create comprehensive UI/UX designs following Material 3 guidelines
4. **Market Research**: Validate features with target user group
5. **Implementation**: Begin Phase 1 development following the roadmap

---

*This implementation guide provides a comprehensive roadmap for building SmartSplit. Regular reviews and updates should be conducted as development progresses and new requirements emerge.*