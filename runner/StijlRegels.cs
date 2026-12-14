using System.Text.RegularExpressions;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

/// <summary>
/// De eigen stijlregels (CSB…), die StyleCop niet heeft. Ze lopen op het
/// syntaxmodel en, waar het type nodig is, op het semantisch model. Elke
/// overtreding heeft een code, een plaats en de naam waarover het gaat; de
/// meldingen en het niveau staan in StijlControle.
/// </summary>
static class StijlRegels
{
    // de codes van de eigen regels
    public const string GeenVar = "CSB001";
    public const string GeenUnderscore = "CSB002";
    public const string InitializeComponent = "CSB003";
    public const string AutoProperty = "CSB004";
    public const string LegeMethode = "CSB005";
    public const string HandlerNaam = "CSB006";
    public const string Tuple = "CSB007";
    public const string CaseGuard = "CSB008";
    public const string OutParameter = "CSB009";
    public const string Dynamic = "CSB010";
    public const string WhileTrue = "CSB011";
    public const string BreakInLus = "CSB012";
    public const string VergelijkBool = "CSB013";
    public const string NietPuur = "CSB014";
    public const string StringPlus = "CSB015";
    public const string Ongebruikt = "CSB016";
    public const string LangeMethode = "CSB017";
    public const string DiepeNesting = "CSB018";
    public const string TryOntbreekt = "CSB020";
    public const string LegeCatch = "CSB021";
    public const string GeenIOException = "CSB022";
    public const string AlgemeneCatch = "CSB023";
    public const string OnverwachteTry = "CSB024";
    public const string LangeTry = "CSB025";

    // de grenzen voor de omvang van methodes en try-blokken
    const int MaxRegelsMethode = 100;
    const int MaxNesting = 4;
    const int MaxRegelsTry = 5;

    // een event handler zoals Visual Studio hem noemt voor een element zonder naam, zoals in reposchecker; eventueel met _1
    static readonly Regex VsHandler = new(@"^(Button_Click|CheckBox_Checked|ComboBox_SelectionChanged|ListBox_SelectionChanged|RadioButton_Checked|Slider_ValueChanged|TextBox_TextChanged)(_\d+)?$");

    // de klassen voor bestandsbewerkingen en de exceptions die erbij horen
    static readonly string[] BestandsKlassen = ["File", "Directory"];
    static readonly string[] BestandsObjecten = ["StreamReader", "StreamWriter", "FileInfo", "DirectoryInfo"];
    static readonly string[] IoExceptions = ["IOException", "FileNotFoundException", "DirectoryNotFoundException"];

    // de types waarvan Parse een omzetting is die kan mislukken
    static readonly string[] ParseTypes = ["int", "long", "double", "decimal"];

    /// <summary>
    /// Geeft de overtredingen in één bestand. De regels over exception
    /// handling lopen enkel als de oefening erom vraagt; pureMethods kiest de
    /// hulpmethodes in Program en de code-behind die puur moeten zijn (null:
    /// geen).
    /// </summary>
    public static List<(string Code, Location Plaats, string Naam)> Controleer(SyntaxTree tree, SemanticModel model, List<SyntaxTree> alle, bool checkExceptions, List<string>? pureMethods)
    {
        // alle knopen van het bestand, één keer opgesomd
        List<(string, Location, string)> overtredingen = [];
        List<SyntaxNode> knopen = tree.GetRoot().DescendantNodes().ToList();

        // de regels op losse knopen
        foreach (SyntaxNode knoop in knopen)
        {
            ControleerKnoop(knoop, model, overtredingen);
        }

        // de regels per type, per methode en per property
        foreach (TypeDeclarationSyntax type in knopen.OfType<TypeDeclarationSyntax>())
        {
            ControleerType(type, tree, alle, overtredingen);
            ControleerPuur(type, tree, model, pureMethods, overtredingen);
        }

        // exception handling, enkel als de oefening het vraagt
        if (checkExceptions) ControleerExceptions(knopen, overtredingen);

        return overtredingen;
    }

    // ── Losse knopen ──────────────────────────────────────────────────────────

    /// <summary>
    /// De regels die op één knoop kijken: var, underscores, niet toegelaten
    /// constructies, lussen, bool-vergelijkingen en strings met +.
    /// </summary>
    static void ControleerKnoop(SyntaxNode knoop, SemanticModel model, List<(string, Location, string)> overtredingen)
    {
        // var bij een lokale variabele, in foreach en bij out var of deconstructie
        TypeSyntax? declaratieType = knoop switch
        {
            LocalDeclarationStatementSyntax lokaal => lokaal.Declaration.Type,
            ForEachStatementSyntax lus => lus.Type,
            DeclarationExpressionSyntax declaratie => declaratie.Type,
            _ => null,
        };
        if (declaratieType != null && declaratieType.IsVar) overtredingen.Add((GeenVar, declaratieType.GetLocation(), "var"));

        // een underscore in een naam
        ControleerUnderscore(knoop, overtredingen);

        // niet toegelaten: tuples, case guards, out-parameters, dynamic en ExpandoObject
        switch (knoop)
        {
            case TupleTypeSyntax or TupleExpressionSyntax when knoop.Parent is not (TupleTypeSyntax or TupleExpressionSyntax or ArgumentSyntax { Parent: TupleExpressionSyntax }):
                overtredingen.Add((Tuple, knoop.GetLocation(), knoop.ToString()));
                break;
            case WhenClauseSyntax:
                overtredingen.Add((CaseGuard, knoop.GetLocation(), "when"));
                break;
            case ParameterSyntax parameter when parameter.Modifiers.Any(SyntaxKind.OutKeyword):
                overtredingen.Add((OutParameter, parameter.GetLocation(), parameter.Identifier.Text));
                break;
            case IdentifierNameSyntax naam when naam.Identifier.Text == "ExpandoObject" || (naam.Identifier.Text == "dynamic" && model.GetTypeInfo(naam).Type?.TypeKind == TypeKind.Dynamic):
                overtredingen.Add((Dynamic, naam.GetLocation(), naam.Identifier.Text));
                break;
        }

        // lussen: while (true), en break in een lus in plaats van in een switch
        if (knoop is WhileStatementSyntax { Condition: LiteralExpressionSyntax conditie } && conditie.IsKind(SyntaxKind.TrueLiteralExpression)) overtredingen.Add((WhileTrue, knoop.GetLocation(), "while (true)"));
        if (knoop is BreakStatementSyntax && knoop.Ancestors().FirstOrDefault(IsLusOfSwitch) is not (SwitchSectionSyntax or null)) overtredingen.Add((BreakInLus, knoop.GetLocation(), "break"));

        // == true en == false bij een gewone bool
        if (knoop is BinaryExpressionSyntax vergelijking && (vergelijking.IsKind(SyntaxKind.EqualsExpression) || vergelijking.IsKind(SyntaxKind.NotEqualsExpression)))
        {
            ExpressionSyntax? ander = IsBoolLiteral(vergelijking.Right) ? vergelijking.Left : IsBoolLiteral(vergelijking.Left) ? vergelijking.Right : null;
            if (ander != null && model.GetTypeInfo(ander).Type?.SpecialType == SpecialType.System_Boolean) overtredingen.Add((VergelijkBool, vergelijking.GetLocation(), vergelijking.ToString()));
        }

        // + tussen een string en een niet-constante waarde, enkel de buitenste
        if (knoop is BinaryExpressionSyntax som && som.IsKind(SyntaxKind.AddExpression) && som.Parent is not BinaryExpressionSyntax { RawKind: (int)SyntaxKind.AddExpression }
            && model.GetTypeInfo(som).Type?.SpecialType == SpecialType.System_String && !model.GetConstantValue(som).HasValue)
        {
            overtredingen.Add((StringPlus, som.GetLocation(), som.ToString()));
        }
    }

    /// <summary>
    /// Geen underscore in de naam van een type, member, variabele of
    /// parameter; een discard (_) mag, en een veld mag met _ beginnen.
    /// </summary>
    static void ControleerUnderscore(SyntaxNode knoop, List<(string, Location, string)> overtredingen)
    {
        // de naam, en of een _ vooraan mag (enkel bij een veld)
        (SyntaxToken? naam, bool isVeld) = knoop switch
        {
            BaseTypeDeclarationSyntax typeDeclaratie => (typeDeclaratie.Identifier, false),
            MethodDeclarationSyntax methode => (methode.Identifier, false),
            PropertyDeclarationSyntax property => (property.Identifier, false),
            EnumMemberDeclarationSyntax enumWaarde => (enumWaarde.Identifier, false),
            LocalFunctionStatementSyntax functie => (functie.Identifier, false),
            ParameterSyntax parameter => (parameter.Identifier, false),
            VariableDeclaratorSyntax variabele => (variabele.Identifier, variabele.Parent?.Parent is FieldDeclarationSyntax),
            SingleVariableDesignationSyntax designatie => (designatie.Identifier, false),
            _ => ((SyntaxToken?)null, false),
        };
        if (naam == null) return;

        // een event handler in WPF heeft een underscore tussen element en event
        if (knoop is MethodDeclarationSyntax handler && IsEventHandler(handler)) return;

        // geen underscore, behalve vooraan bij een veld
        string tekst = naam.Value.Text;
        if (tekst.Trim('_').Length == 0) return;
        string teControleren = isVeld ? tekst.TrimStart('_') : tekst;
        if (teControleren.Contains('_')) overtredingen.Add((GeenUnderscore, naam.Value.GetLocation(), tekst));
    }

    // ── Types, methodes en properties ─────────────────────────────────────────

    /// <summary>
    /// De regels per type: InitializeComponent in MainWindow, Console buiten
    /// Program, en per methode en property de regels op hun inhoud.
    /// </summary>
    static void ControleerType(TypeDeclarationSyntax type, SyntaxTree tree, List<SyntaxTree> alle, List<(string, Location, string)> overtredingen)
    {
        // de methodes en properties van dit type zelf, niet van geneste types
        List<MethodDeclarationSyntax> methodes = type.Members.OfType<MethodDeclarationSyntax>().ToList();
        List<PropertyDeclarationSyntax> properties = type.Members.OfType<PropertyDeclarationSyntax>().ToList();

        // InitializeComponent in de constructor van MainWindow
        if (Path.GetFileName(tree.FilePath) == "MainWindow.xaml.cs" && type.Identifier.Text == "MainWindow")
        {
            bool aanwezig = type.Members.OfType<ConstructorDeclarationSyntax>().Any(c => c.DescendantNodes().OfType<IdentifierNameSyntax>().Any(n => n.Identifier.Text == "InitializeComponent"));
            if (!aanwezig) overtredingen.Add((InitializeComponent, type.Identifier.GetLocation(), type.Identifier.Text));
        }

        // de properties
        foreach (PropertyDeclarationSyntax property in properties)
        {
            if (KanAutoZijn(property)) overtredingen.Add((AutoProperty, property.Identifier.GetLocation(), property.Identifier.Text));
            if (IsPrivate(property.Modifiers) && !IsGebruikt(property.Identifier.Text, property, alle)) overtredingen.Add((Ongebruikt, property.Identifier.GetLocation(), property.Identifier.Text));
        }

        // de methodes
        foreach (MethodDeclarationSyntax methode in methodes)
        {
            ControleerMethode(methode, alle, overtredingen);
        }

        // de constructors: omvang en nesting
        foreach (ConstructorDeclarationSyntax constructor in type.Members.OfType<ConstructorDeclarationSyntax>())
        {
            ControleerOmvang(constructor.Body, constructor.Identifier, overtredingen);
        }
    }

    /// <summary>
    /// De regels per methode: leeg, de naam van een event handler, ongebruikt,
    /// en de omvang.
    /// </summary>
    static void ControleerMethode(MethodDeclarationSyntax methode, List<SyntaxTree> alle, List<(string, Location, string)> overtredingen)
    {
        // een lege methode, behalve abstract, partial of extern
        bool zonderBody = methode.Modifiers.Any(m => m.Text is "abstract" or "partial" or "extern");
        if (!zonderBody && methode.Body != null && methode.Body.Statements.Count == 0) overtredingen.Add((LegeMethode, methode.Identifier.GetLocation(), methode.Identifier.Text));

        // een event handler met de naam die Visual Studio geeft
        if (IsEventHandler(methode) && VsHandler.IsMatch(methode.Identifier.Text)) overtredingen.Add((HandlerNaam, methode.Identifier.GetLocation(), methode.Identifier.Text));

        // een ongebruikte private methode; Main en event handlers worden van buitenaf opgeroepen
        bool vanBuitenaf = methode.Identifier.Text == "Main" || IsEventHandler(methode);
        if (!vanBuitenaf && IsPrivate(methode.Modifiers) && !IsGebruikt(methode.Identifier.Text, methode, alle)) overtredingen.Add((Ongebruikt, methode.Identifier.GetLocation(), methode.Identifier.Text));

        // de omvang en de nesting; Main bevat in de oefeningen de gegeven testcode en mag lang zijn
        if (methode.Identifier.Text != "Main") ControleerOmvang(methode.Body, methode.Identifier, overtredingen);
    }

    /// <summary>
    /// Te veel regels code in een methode of constructor, of te diepe nesting.
    /// </summary>
    static void ControleerOmvang(BlockSyntax? body, SyntaxToken naam, List<(string, Location, string)> overtredingen)
    {
        if (body == null) return;
        if (TelCodeRegels(body) > MaxRegelsMethode) overtredingen.Add((LangeMethode, naam.GetLocation(), naam.Text));
        if (MaxDiepte(body) > MaxNesting) overtredingen.Add((DiepeNesting, naam.GetLocation(), naam.Text));
    }

    // ── Pure methodes ─────────────────────────────────────────────────────────

    /// <summary>
    /// Controleert of de members van een type puur zijn. Bij een eigen klasse
    /// altijd elke methode, constructor en property: geen Console, geen
    /// WPF-controls, geen statische velden of properties van een andere
    /// klasse. Bij Program en de code-behind enkel de hulpmethodes die
    /// pureMethods kiest, en daar zijn ook de eigen velden niet toegelaten.
    /// </summary>
    static void ControleerPuur(TypeDeclarationSyntax type, SyntaxTree tree, SemanticModel model, List<string>? pureMethods, List<(string, Location, string)> overtredingen)
    {
        // de soort klasse: met Main, code-behind of een eigen klasse
        bool metMain = type.Members.OfType<MethodDeclarationSyntax>().Any(m => m.Identifier.Text == "Main");
        bool codeBehind = tree.FilePath.EndsWith(".xaml.cs") || (type.BaseList?.Types.Any(b => b.Type.ToString().Split('.').Last() is "Window" or "Page" or "UserControl") ?? false);
        bool eigenKlasse = !metMain && !codeBehind;
        if (!eigenKlasse && pureMethods == null) return;
        INamedTypeSymbol? eigenType = model.GetDeclaredSymbol(type);

        // de members die puur moeten zijn
        foreach (MemberDeclarationSyntax member in type.Members)
        {
            // de naam; bij Program en de code-behind enkel gekozen hulpmethodes, niet Main en geen event handlers
            string? naam = member switch
            {
                MethodDeclarationSyntax methode => methode.Identifier.Text,
                ConstructorDeclarationSyntax when eigenKlasse => "constructor",
                PropertyDeclarationSyntax property when eigenKlasse => property.Identifier.Text,
                _ => null,
            };
            if (naam == null) continue;
            if (!eigenKlasse && (member is not MethodDeclarationSyntax hulp || naam == "Main" || IsEventHandler(hulp) || !IsGekozen(type.Identifier.Text, naam, pureMethods!))) continue;

            // de overtredingen in dit member, één per soort
            string volledigeNaam = naam == "constructor" ? $"de constructor van `{type.Identifier.Text}`" : $"`{type.Identifier.Text}.{naam}`";
            foreach ((Location plaats, string reden) in ZoekOnzuiver(member, model, eigenType, eigenKlasse))
            {
                overtredingen.Add((NietPuur, plaats, $"{volledigeNaam} is niet puur: {reden}"));
            }
        }
    }

    /// <summary>
    /// Zoekt in een member wat het onzuiver maakt: Console, WPF-controls en
    /// velden of properties van buiten; per soort de eerste plaats.
    /// </summary>
    static List<(Location, string)> ZoekOnzuiver(MemberDeclarationSyntax member, SemanticModel model, INamedTypeSymbol? eigenType, bool eigenKlasse)
    {
        // per soort de eerste overtreding
        Dictionary<string, (Location, string)> gevonden = [];
        foreach (SyntaxNode knoop in member.DescendantNodes())
        {
            // Console
            if (knoop is MemberAccessExpressionSyntax toegang && toegang.Expression.ToString() is "Console" or "System.Console")
            {
                gevonden.TryAdd("console", (toegang.GetLocation(), "gebruikt `Console`"));
                continue;
            }

            // enkel namen die naar een veld, property, variabele of parameter verwijzen
            if (knoop is not IdentifierNameSyntax naam) continue;
            ISymbol? symbool = model.GetSymbolInfo(naam).Symbol;
            ITypeSymbol? type = symbool switch
            {
                IFieldSymbol veld => veld.Type,
                IPropertySymbol property => property.Type,
                ILocalSymbol lokaal => lokaal.Type,
                IParameterSymbol parameter => parameter.Type,
                _ => null,
            };
            if (type == null) continue;

            // een WPF-control
            if (type.ContainingNamespace?.ToDisplayString().StartsWith("System.Windows") ?? false)
            {
                gevonden.TryAdd("wpf", (naam.GetLocation(), $"gebruikt WPF-control `{naam.Identifier.Text}`"));
                continue;
            }

            // een veld of property uit de code van de student, geen constante
            if (symbool is not (IFieldSymbol or IPropertySymbol) || symbool is IFieldSymbol { IsConst: true } || !symbool.Locations.Any(l => l.IsInSource)) continue;
            bool vanEigenType = SymbolEqualityComparer.Default.Equals(symbool.ContainingType, eigenType);

            // eigen klasse: geen statische van een andere klasse; hulpmethode: ook geen eigen velden en properties
            bool vanBuiten = eigenKlasse ? symbool.IsStatic && !vanEigenType : vanEigenType || symbool.IsStatic;
            if (vanBuiten) gevonden.TryAdd("extern", (naam.GetLocation(), $"gebruikt `{naam.Identifier.Text}` van buiten de methode"));
        }
        return gevonden.Values.ToList();
    }

    /// <summary>
    /// Zegt of een hulpmethode gekozen is in pureMethods: ze past bij een
    /// gewoon element en bij geen element met !. Een element is Klasse.Methode
    /// of Methode, met * als joker, of een /regex/ op Klasse.Methode.
    /// </summary>
    static bool IsGekozen(string klasse, string methode, List<string> keuze)
    {
        // past een element bij deze methode
        bool Past(string element)
        {
            // een regex op Klasse.Methode
            Match regex = Regex.Match(element, @"^/(.*)/([a-z]*)$");
            if (regex.Success) return new Regex(regex.Groups[1].Value, regex.Groups[2].Value.Contains('i') ? RegexOptions.IgnoreCase : RegexOptions.None).IsMatch($"{klasse}.{methode}");

            // een naam met jokers, met of zonder klasse
            string doel = element.Contains('.') ? $"{klasse}.{methode}" : methode;
            return Regex.IsMatch(doel, $"^{Regex.Escape(element).Replace(@"\*", ".*")}$");
        }

        // minstens één gewoon element en geen enkel element met !
        return keuze.Where(e => !e.StartsWith('!')).Any(Past) && !keuze.Where(e => e.StartsWith('!')).Any(e => Past(e[1..]));
    }

    // ── Exception handling ────────────────────────────────────────────────────

    /// <summary>
    /// De regels over exception handling: een try-catch rond bestandsbewerkingen
    /// en omzettingen, en de vorm van elke try en catch.
    /// </summary>
    static void ControleerExceptions(List<SyntaxNode> knopen, List<(string, Location, string)> overtredingen)
    {
        // elke bestandsbewerking of omzetting buiten een try-blok
        foreach (SyntaxNode knoop in knopen.Where(k => IsBestandsBewerking(k) || IsOmzetting(k)))
        {
            bool inTry = knoop.Ancestors().OfType<TryStatementSyntax>().Any(t => t.Block.Span.Contains(knoop.Span));
            if (!inTry) overtredingen.Add((TryOntbreekt, knoop.GetLocation(), Kort(knoop)));
        }

        // elke try en zijn catches
        foreach (TryStatementSyntax tryBlok in knopen.OfType<TryStatementSyntax>())
        {
            // wat er in het try-blok gebeurt
            List<SyntaxNode> inhoud = tryBlok.Block.DescendantNodes().ToList();
            bool metBestand = inhoud.Any(IsBestandsBewerking);
            bool metOmzetting = inhoud.Any(k => IsOmzetting(k) || IsParseExact(k));
            Location plaats = tryBlok.TryKeyword.GetLocation();

            // een lege catch, of een algemene
            foreach (CatchClauseSyntax vangst in tryBlok.Catches)
            {
                if (vangst.Block.Statements.Count == 0) overtredingen.Add((LegeCatch, vangst.CatchKeyword.GetLocation(), "catch"));
                string type = vangst.Declaration?.Type.ToString() ?? "Exception";
                if (type is "Exception" or "System.Exception") overtredingen.Add((AlgemeneCatch, vangst.CatchKeyword.GetLocation(), type));
            }

            // een bestandsbewerking zonder IOException, een try zonder reden, een lang try-blok
            bool metIo = tryBlok.Catches.Any(c => IoExceptions.Contains(c.Declaration?.Type.ToString().Split('.').Last()));
            if (metBestand && !metIo) overtredingen.Add((GeenIOException, plaats, "try"));
            if (!metBestand && !metOmzetting) overtredingen.Add((OnverwachteTry, plaats, "try"));
            if (TelCodeRegels(tryBlok.Block) > MaxRegelsTry) overtredingen.Add((LangeTry, plaats, "try"));
        }
    }

    // ── Hulpfuncties ──────────────────────────────────────────────────────────

    /// <summary>
    /// Zegt of een knoop een lus of een switch-sectie is, voor break.
    /// </summary>
    static bool IsLusOfSwitch(SyntaxNode knoop)
    {
        return knoop is ForStatementSyntax or ForEachStatementSyntax or WhileStatementSyntax or DoStatementSyntax or SwitchSectionSyntax;
    }

    /// <summary>
    /// Zegt of een expressie true of false is.
    /// </summary>
    static bool IsBoolLiteral(ExpressionSyntax expressie)
    {
        return expressie.IsKind(SyntaxKind.TrueLiteralExpression) || expressie.IsKind(SyntaxKind.FalseLiteralExpression);
    }

    /// <summary>
    /// Zegt of een methode een event handler is: twee parameters, de eerste
    /// object sender, de tweede een EventArgs, ook een generieke zoals
    /// RoutedPropertyChangedEventArgs&lt;double&gt;.
    /// </summary>
    static bool IsEventHandler(MethodDeclarationSyntax methode)
    {
        SeparatedSyntaxList<ParameterSyntax> parameters = methode.ParameterList.Parameters;
        string tweede = parameters.Count == 2 ? parameters[1].Type?.ToString().Split('<')[0] ?? "" : "";
        return parameters.Count == 2
            && parameters[0].Type?.ToString() is "object" or "object?"
            && tweede.EndsWith("EventArgs");
    }

    /// <summary>
    /// Zegt of een member private is: private, of zonder toegankelijkheid.
    /// </summary>
    static bool IsPrivate(SyntaxTokenList modifiers)
    {
        if (modifiers.Any(m => m.Text is "override" or "abstract" or "virtual")) return false;
        return !modifiers.Any(m => m.Text is "public" or "protected" or "internal");
    }

    /// <summary>
    /// Zegt of een naam ergens anders dan in zijn eigen declaratie gebruikt
    /// wordt, in een van de bestanden.
    /// </summary>
    static bool IsGebruikt(string naam, SyntaxNode declaratie, List<SyntaxTree> alle)
    {
        return alle.Any(tree => tree.GetRoot().DescendantNodes().OfType<IdentifierNameSyntax>()
            .Any(n => n.Identifier.Text == naam && !declaratie.Span.Contains(n.Span) || n.Identifier.Text == naam && n.SyntaxTree != declaratie.SyntaxTree));
    }

    /// <summary>
    /// Zegt of een property een auto-property kan zijn: de getter geeft enkel
    /// een veld terug en de setter zet enkel dat veld.
    /// </summary>
    static bool KanAutoZijn(PropertyDeclarationSyntax property)
    {
        // een getter en een setter, allebei met inhoud
        AccessorDeclarationSyntax? getter = property.AccessorList?.Accessors.FirstOrDefault(a => a.IsKind(SyntaxKind.GetAccessorDeclaration));
        AccessorDeclarationSyntax? setter = property.AccessorList?.Accessors.FirstOrDefault(a => a.IsKind(SyntaxKind.SetAccessorDeclaration));
        if (getter == null || setter == null) return false;

        // de getter: return veld; of => veld
        ExpressionSyntax? terug = getter.ExpressionBody?.Expression
            ?? (getter.Body?.Statements is [ReturnStatementSyntax { Expression: { } waarde }] ? waarde : null);

        // de setter: veld = value; of => veld = value
        ExpressionSyntax? zet = setter.ExpressionBody?.Expression
            ?? (setter.Body?.Statements is [ExpressionStatementSyntax { Expression: { } toekenning }] ? toekenning : null);

        // hetzelfde veld
        return terug is IdentifierNameSyntax veld
            && zet is AssignmentExpressionSyntax { Left: IdentifierNameSyntax doel, Right: IdentifierNameSyntax { Identifier.Text: "value" } }
            && doel.Identifier.Text == veld.Identifier.Text;
    }

    /// <summary>
    /// Telt de regels code in een blok: zonder lege regels, regels met enkel
    /// een accolade en regels met enkel commentaar.
    /// </summary>
    static int TelCodeRegels(BlockSyntax blok)
    {
        // de regels tussen de accolades van het blok
        string tekst = blok.ToString();
        string[] regels = tekst.Split('\n').Skip(1).SkipLast(1).ToArray();

        // enkel de regels met code
        return regels.Select(r => r.Trim()).Count(r => r.Length > 0 && r != "{" && r != "}" && !r.StartsWith("//"));
    }

    /// <summary>
    /// Geeft de diepste nesting van lussen, if, switch en try in een blok; een
    /// else if telt niet als extra niveau.
    /// </summary>
    static int MaxDiepte(SyntaxNode knoop)
    {
        // de diepste nesting onder deze knoop
        int dieper = knoop.ChildNodes().Select(MaxDiepte).DefaultIfEmpty(0).Max();

        // deze knoop telt als niveau, behalve een else if
        bool isNiveau = knoop is ForStatementSyntax or ForEachStatementSyntax or WhileStatementSyntax or DoStatementSyntax or SwitchStatementSyntax or TryStatementSyntax
            || knoop is IfStatementSyntax && knoop.Parent is not ElseClauseSyntax;
        return dieper + (isNiveau ? 1 : 0);
    }

    /// <summary>
    /// Zegt of een knoop een bestandsbewerking is: File.… of Directory.…, of
    /// new StreamReader, StreamWriter, FileInfo of DirectoryInfo.
    /// </summary>
    static bool IsBestandsBewerking(SyntaxNode knoop)
    {
        return knoop switch
        {
            InvocationExpressionSyntax { Expression: MemberAccessExpressionSyntax { Expression: IdentifierNameSyntax klasse } } => BestandsKlassen.Contains(klasse.Identifier.Text),
            ObjectCreationExpressionSyntax nieuw => BestandsObjecten.Contains(nieuw.Type.ToString().Split('.').Last()),
            ImplicitObjectCreationExpressionSyntax { Parent: EqualsValueClauseSyntax { Parent: VariableDeclaratorSyntax { Parent: VariableDeclarationSyntax declaratie } } } => BestandsObjecten.Contains(declaratie.Type.ToString().Split('.').Last()),
            _ => false,
        };
    }

    /// <summary>
    /// Zegt of een knoop een omzetting is die kan mislukken: int.Parse,
    /// long.Parse, double.Parse, decimal.Parse of Convert.To….
    /// </summary>
    static bool IsOmzetting(SyntaxNode knoop)
    {
        if (knoop is not InvocationExpressionSyntax { Expression: MemberAccessExpressionSyntax toegang }) return false;
        string type = toegang.Expression.ToString();
        string methode = toegang.Name.Identifier.Text;
        return ParseTypes.Contains(type) && methode == "Parse" || type == "Convert" && methode.StartsWith("To");
    }

    /// <summary>
    /// Zegt of een knoop DateTime.ParseExact is, dat met of zonder try mag.
    /// </summary>
    static bool IsParseExact(SyntaxNode knoop)
    {
        return knoop is InvocationExpressionSyntax { Expression: MemberAccessExpressionSyntax { Name.Identifier.Text: "ParseExact" } };
    }

    /// <summary>
    /// Geeft een korte tekst voor een oproep: het deel voor de haakjes.
    /// </summary>
    static string Kort(SyntaxNode knoop)
    {
        return knoop switch
        {
            InvocationExpressionSyntax oproep => oproep.Expression.ToString(),
            ObjectCreationExpressionSyntax nieuw => $"new {nieuw.Type}",
            ImplicitObjectCreationExpressionSyntax { Parent.Parent.Parent: VariableDeclarationSyntax declaratie } => $"new {declaratie.Type}",
            _ => knoop.ToString(),
        };
    }
}
