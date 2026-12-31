// Paste in a blank Power Query query, then set the folder to your local CSV export folder.
let
    ExportFolder = "C:\QubitRuns",
    Columns = {"simulation_id", "created_utc", "angle_degrees", "seed", "shot_count", "shot_index", "outcome", "source"},
    Files = Folder.Contents(ExportFolder),
    Exports = Table.SelectRows(Files, each [Extension] = ".csv" and Text.StartsWith([Name], "qubit-") and Value.Is([Content], type binary)),
    Parsed = Table.AddColumn(Exports, "Rows", each
        let
            CsvRows = Csv.Document([Content], [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
            WithHeaders = Table.PromoteHeaders(CsvRows, [PromoteAllScalars=true])
        in
            Table.SelectColumns(WithHeaders, Columns),
        type table),
    Combined = Table.Combine({#table(Columns, {})} & Parsed[Rows]),
    Typed = Table.TransformColumnTypes(Combined, {
        {"simulation_id", type text}, {"created_utc", type datetimezone},
        {"angle_degrees", type number}, {"seed", type number}, {"shot_count", type number},
        {"shot_index", type number}, {"outcome", type number}, {"source", type text}
    }, "en-US"),
    Rows = Table.Distinct(Typed)
in
    Rows
