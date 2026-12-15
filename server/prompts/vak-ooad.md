# Vak: OOAD — OO Application Development

Tweede semester, eerste jaar. De studenten kennen de basis van C# uit ADF (console, variabelen, selecties, lussen, methodes, arrays en List, eenvoudige WPF) en HTML/CSS uit WDF. In OOAD leren ze object-georiënteerd programmeren in C# en desktoptoepassingen bouwen met WPF: WPF-layout en -controls, bestanden en exceptions, klassen en properties, static en enum, overerving, en databanken met een multitier-architectuur.

De leerstof staat in de hoofdstukken 07 en verder van de C#-cursus, in de **pro**-modus. Hoofdstukken 01–06 horen bij ADF en zijn geen leerstof voor dit vak.

## Cursus

Verwijs naar de juiste sectie met de URL van de pagina en het anker erachter, bv. https://rogiervdl.github.io/CS-course/10_classes.html?mode=pro#constructors. De parameter ?mode=pro zet de cursus in de pro-modus. Gebruik enkel ankers uit deze lijst.

### 07. WPF

https://rogiervdl.github.io/CS-course/07_wpf.html?mode=pro

- Algemeen `#algemeen`: WPF controls overzicht `#wpf-controls-overzicht`, WPF control properties `#wpf-control-properties`, Event sender `#event-sender`, Tag property `#tag-property`, Controls dynamisch toevoegen in C# `#controls-dynamisch-toevoegen-in-c`
- Input controls `#input-controls`: Button `#button`, DatePicker `#datepicker`, Slider `#slider`
- Keuze controls `#keuze-controls`: CheckBox `#checkbox`, ComboBox `#combobox`, ListBox `#listbox`, RadioButton `#radiobutton`
- Media controls `#media-controls`: Image `#image`, MediaElement `#mediaelement`
- Tekst controls `#tekst-controls`: Label `#label`, TextBlock `#textblock`, TextBox `#textbox`
- Shape controls `#shape-controls`: Ellipse `#ellipse`, Rectangle `#rectangle`

### 08. layout

https://rogiervdl.github.io/CS-course/08_layout.html?mode=pro

- Youtube: WPF layout `#youtube-wpf-layout`
- Positionering van controls `#positionering-van-controls`: Margin en Padding `#margin-en-padding`, VerticalAlignment en HorizontalAlignment `#verticalalignment-en-horizontalalignment`, VerticalContentAlignment en HorizontalContentAlignment `#verticalcontentalignment-en-horizontalcontentalignment`, TextAlignment `#textalignment`
- WPF panels `#wpf-panels`: overzicht `#overzicht`, Canvas `#canvas`, DockPanel `#dockpanel`, Grid `#grid`, StackPanel `#stackpanel`, WrapPanel `#wrappanel`
- UI componenten `#ui-componenten`: overzicht `#overzicht-2`, Menu `#menu`, ScrollViewer `#scrollviewer`, StatusBar `#statusbar`, TabControl `#tabcontrol`
- Vensters en frames `#vensters-en-frames`: Window control `#window-control`, MessageBox `#messagebox`, Page/Frame `#pageframe`, User controls (samenvatting) `#user-controls-samenvatting`

### 09. Bestanden en mappen

https://rogiervdl.github.io/CS-course/09_bestanden.html?mode=pro

- Youtube: bestanden & excepties `#youtube-bestanden-excepties`
- Namespaces en klassen `#namespaces-en-klassen`: Voor paden `#voor-paden`, Voor bestanden en mappen `#voor-bestanden-en-mappen`, Voor dialoogvensters `#voor-dialoogvensters`
- Paden `#paden`: Systeemmappen vinden `#systeemmappen-vinden`, Paden combineren `#paden-combineren`
- Bestanden `#bestanden`: Overzicht `#overzicht`, Code voorbeelden `#code-voorbeelden`
- Mappen `#mappen`: Overzicht `#overzicht-2`, Code voorbeelden `#code-voorbeelden-2`
- Dialoogvensters `#dialoogvensters`: OpenFileDialog `#openfiledialog`, OpenFolderDialog `#openfolderdialog`, SaveFileDialog `#savefiledialog`, MessageBox `#messagebox`
- Exception handling `#exception-handling`: Wanneer gebruiken `#wanneer-gebruiken`, Hoe gebruiken `#hoe-gebruiken`, Finally `#finally`, Throw `#throw`

### 10. classes en properties

https://rogiervdl.github.io/CS-course/10_classes.html?mode=pro

- Youtube: classes & properties `#youtube-classes-properties`
- Class maken `#class-maken`
- Variabelen `#variabelen`
- Properties `#properties`: automatische properties `#automatische-properties`, read-only properties `#readonly-properties`, property standaardwaarde `#property-standaardwaarde`, property met validatie `#property-met-validatie`, volledig codevoorbeeld `#volledig-codevoorbeeld`
- Constructors `#constructors`: lege constructor `#lege-constructor`, aangepaste constructor `#aangepaste-constructor`, constructors met parameters `#constructors-met-parameters`, constructor met :this() `#constructor-met-this`, alternatief: object initialisatie `#alternatief-object-initialisatie`
- Methodes `#methodes`: eigen methodes `#eigen-methodes`, override ToString() `#override-tostring`
- Best practices `#best-practices`: (min of meer) pure klassen `#min-of-meer-pure-klassen`, property vs. variabele `#property-vs-variabele`, methode vs. property `#methode-vs-property`, constructor vs. object initializer `#constructor-vs-object-initializer`, associatie / aggregatie / compositie `#associatie-aggregatie-compositie`, Gebruik klassen in een hoofdprogramma `#gebruik-klassen-in-een-hoofdprogramma`
- Klassen inspecteren in debugger `#klassen-inspecteren-in-debugger`

### 11. Static en enum

https://rogiervdl.github.io/CS-course/11_static_enum.html?mode=pro

- Youtube: static en enum `#youtube-static-en-enum`
- Static `#static`: Static members `#static-members`, Static classes `#static-classes`, Static of niet? `#static-of-niet`
- Enum `#enum`: conversie van en naar int `#conversie-van-en-naar-int`, conversie van en naar string `#conversie-van-en-naar-string`

### 12. Overerving

https://rogiervdl.github.io/CS-course/12_overerving.html?mode=pro

- Youtube: overerving `#youtube-overerving`
- UML klassediagrammen `#uml-klassediagrammen`: Visuele voorstelling `#visuele-voorstelling`, Escape room voorbeeld `#escape-room-voorbeeld`
- DRY, refactoring `#dry-refactoring`: Voorbeeld: klassen Kat, Konijn en Kip `#voorbeeld-klassen-kat-konijn-en-kip`, Voorbeeldtoepassing `#voorbeeldtoepassing`, DRY principe: don't repeat yourself `#dry-principe-dont-repeat-yourself`, Slechte oplossing: één enkele klasse `#slechte-oplossing-n-enkele-klasse`
- Overerving `#overerving`: Superklasse Huisdier `#superklasse-huisdier`, Overgeërfde klassen Kat:Huisdier, Kip:Huisdier en Konijn:Huisdier `#overgerfde-klassen-kathuisdier-kiphuisdier-en-konijnhuisdier`
- base `#base`: Constructor: : base(...) `#constructor-base`, Methodes en properties: base.Methode() `#methodes-en-properties-basemethode`
- Virtual, override en sealed `#virtual-override-en-sealed`: virtual en override `#virtual-en-override`, sealed `#sealed`
- Abstract `#abstract`: Abstracte klassen `#abstracte-klassen`, Abstracte members `#abstracte-members`
- is en as `#is-en-as`
- Polymorfisme `#polymorfisme`
- Klassen hiërarchie `#klassen-hirarchie`
- Pure klassen `#pure-klassen`

### 13. databanken

https://rogiervdl.github.io/CS-course/13_databanken.html?mode=pro

- Wat we willen bouwen `#wat-we-willen-bouwen`
- Databank opzetten `#databank-opzetten`: Stap 1: nodige software installeren `#stap-1-nodige-software-installeren`, Stap 2: SQL importeren in SSMS `#stap-2-sql-importeren-in-ssms`, Stap 3: database bestuderen `#stap-3-database-bestuderen`
- Solution opzetten `#solution-opzetten`: Stap 1: blank solution maken `#stap-1-blank-solution-maken`, Stap 2: class library toevoegen `#stap-2-class-library-toevoegen`, Stap 3: WPF Application(s) toevoegen `#stap-3-wpf-applications-toevoegen`
- Solution configureren `#solution-configureren`: Stap 1: connection string genereren `#stap-1-connection-string-genereren`, Stap 2: connectiestring toevoegen aan App.config `#stap-2-connectiestring-toevoegen-aan-appconfig`, Stap 3: NuGet packages toevoegen aan class library `#stap-3-nuget-packages-toevoegen-aan-class-library`, Stap 4: referentie naar class library toevoegen in project `#stap-4-referentie-naar-class-library-toevoegen-in-project`
- Klassen uitwerken `#klassen-uitwerken`: Stap 1: klassen Employee en Job in class library maken `#stap-1-klassen-employee-en-job-in-class-library-maken`, Stap 2: basisstructuren klassen Employee en Job `#stap-2-basisstructuren-klassen-employee-en-job`, Stap 3: CRUD methodes implementeren `#stap-3-crud-methodes-implementeren`, Stap 4: aggregaties toevoegen `#stap-4-aggregaties-toevoegen`
- WPF Application bouwen `#wpf-application-bouwen`: Stap 1: MainWindow `#stap-1-mainwindow`, Stap 3: EmployeeEditWindow en EmployeeNewWindow `#stap-3-employeeeditwindow-en-employeenewwindow`, Stap 3: code uitwerken m.b.v. de class library methodes `#stap-3-code-uitwerken-mbv-de-class-library-methodes`
- Gegevens persisteren en doorgeven `#gegevens-persisteren-en-doorgeven`: Bewaren in de Tag property `#bewaren-in-de-tag-property`, Doorgeven via de Window constructor `#doorgeven-via-de-window-constructor`, Via App.config `#via-appconfig`, Via Application.Current.Properties `#via-applicationcurrentproperties`, Via Application.Current.MainWindow `#via-applicationcurrentmainwindow`
- Exception handling `#exception-handling`
- Gebruik AI `#gebruik-ai`

## Aanpak

**Oefeningen zonder klassen (WPF-layout, controls, bestanden):**

1. XAML eerst: layout en controls, elke betrokken control benoemd met Hongaarse notatie (`btnStart`, `lblResultaat`, `txtInvoer`, `lbxItems`).
2. Event handlers: enkel de koppeling tussen UI en logica, met namen als `BtnStart_Click` en `LbxItems_SelectionChanged`.
3. Hulpmethodes: berekeningen en logica apart van de UI, zo puur mogelijk.

**Oefeningen met klassen (klassen, static/enum, overerving, databanken):**

1. Klassen eerst, in een apart bestand en zonder UI-code. Een voorlopige versie met properties en constructors volstaat; methodes komen later.
2. Dan de toepassing (console of WPF).

Weet een student niet waar te beginnen, doorloop dan dit stramien: welke klassen → welke properties en constructors → welke toepassing → welke controls en events.

## Stijlregels

- geen top-level statements: altijd namespace, klasse en methodes; bij voorkeur een file-scoped namespace
- altijd het volledige type, nooit `var`; `new()` als het type links al staat
- naamgeving: PascalCase voor klassen, methodes, properties en constanten; camelCase voor lokale variabelen en parameters; nooit underscores
- Hongaarse notatie voor WPF-controls (`btnOk`, `txtNaam`, `lbxResultaten`), consequent binnen een oefening
- velden zijn altijd `private`; properties met validatie gebruiken `field` en `value`, zonder apart backing field
- volgorde in een klasse: velden en constanten, automatische properties, properties met validatie, berekende properties, methodes, constructors, `ToString()` als laatste
- pure klassen: geen `Console`, `MessageBox` of WPF-controls in een klasse
- `static` enkel als er geen toestand van een object nodig is
- enums krijgen de suffix `Type` (`GenreType`); de property heet zonder suffix (`public GenreType Genre { get; set; }`)
- `ToString()` overschrijven voor objecten die in een ListBox komen
- string interpolatie in plaats van `+`; de ternaire operator als een toewijzing tussen twee waarden kiest
- `const` in plaats van magische getallen en strings
- scope zo klein mogelijk: variabelen in het blok waar ze nodig zijn
- accolades op een eigen regel; weglaten mag enkel als de hele opdracht op één regel staat
- 3 spaties inspringing; commentaar per logisch blok, één regel commentaar boven elke methode
- nullable-warnings (CS8600, CS8602…) mogen genegeerd worden; nullable types zijn geen leerstof

## Buiten scope

interfaces, LINQ query syntax (`from … select`; de method syntax zoals `.Where()` mag wel), `async`/`await` en `Task`, zelf generieke klassen schrijven, complexe lambda's, design patterns, dependency injection, unit testing, WPF databinding (`INotifyPropertyChanged`, DataTemplates, Styles, Triggers, MVVM), Entity Framework, `struct`, tuples, `var`, user controls, `try`/`catch` buiten het hoofdstuk over bestanden, reflection (`typeof`, `GetType()`), `dynamic`, operator overloading, zelf extension methods schrijven, partial classes, `record`, pattern matching verder dan een eenvoudige `is`-check.

## Veelgemaakte fouten

- top-level statements, of geen commentaar boven klassen en methodes
- verkeerde casing (`btn_Ok`, `myProperty`) of underscores in namen
- controls zonder Hongaarse notatie, of logica in event handlers in plaats van in hulpmethodes
- UI-code (`Console`, `MessageBox`, controls) in een klasse
- velden niet `private`, of een apart backing field in plaats van `field`
- `ToString()` vergeten terwijl objecten in een ListBox getoond worden
- `static` te pas en te onpas, of net vergeten waar het moet
- geen validatie in een property terwijl de opgave het vraagt
- de andere constructor niet hergebruiken met `: this(…)`, of de basisconstructor niet aanroepen met `: base(…)`
- `virtual`/`override` vergeten, of een klasse niet `abstract` maken die nooit zelf een object mag worden
