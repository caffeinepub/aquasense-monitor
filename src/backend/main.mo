import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Nat32 "mo:core/Nat32";
import List "mo:core/List";

actor {
  type StationId = Nat32;

  type WaterQualityStation = {
    name : Text;
    location : Text;
    latitude : Float;
    longitude : Float;
    active : Bool;
    createdAt : Time.Time;
  };

  type SensorReading = {
    stationId : StationId;
    ph : Float;
    turbidity : Float;
    temperature : Float;
    dissolvedOxygen : Float;
    tds : Float;
    timestamp : Time.Time;
    qualityScore : Nat;
  };

  type AlertSeverity = {
    #warning;
    #critical;
  };

  type QualityParameter = {
    #ph;
    #turbidity;
    #temperature;
    #dissolvedOxygen;
    #tds;
  };

  type Alert = {
    id : Nat32;
    stationId : StationId;
    parameter : QualityParameter;
    severity : AlertSeverity;
    message : Text;
    acknowledged : Bool;
    timestamp : Time.Time;
  };

  module WaterQualityStation {
    public func compare(s1 : WaterQualityStation, s2 : WaterQualityStation) : Order.Order {
      Text.compare(s1.name, s2.name);
    };
  };

  module SensorReading {
    public func compare(r1 : SensorReading, r2 : SensorReading) : Order.Order {
      Int.compare(r2.timestamp, r1.timestamp);
    };
  };

  module Alert {
    public func compare(a1 : Alert, a2 : Alert) : Order.Order {
      Int.compare(a2.timestamp, a1.timestamp);
    };
  };

  public type CreateStationArgs = {
    name : Text;
    location : Text;
    latitude : Float;
    longitude : Float;
  };

  var nextStationId : StationId = 1;
  var nextAlertId : Nat32 = 1;

  let stations = Map.empty<StationId, WaterQualityStation>();
  let readings = Map.empty<StationId, List.List<SensorReading>>();
  let alerts = Map.empty<Nat32, Alert>();

  public shared ({ caller }) func createStation(args : CreateStationArgs) : async StationId {
    let id = nextStationId;
    let station : WaterQualityStation = {
      args with
      active = true;
      createdAt = Time.now();
    };

    stations.add(id, station);
    readings.add(id, List.empty<SensorReading>());
    nextStationId += 1;
    id;
  };

  public query ({ caller }) func getStations() : async [WaterQualityStation] {
    stations.values().toArray().sort();
  };

  public shared ({ caller }) func addReading(stationId : StationId, reading : SensorReading) : async () {
    if (not stations.containsKey(stationId)) {
      Runtime.trap("Station does not exist");
    };

    let qualityScore = calculateQualityScore(reading);

    let updatedReading : SensorReading = {
      reading with stationId;
      timestamp = Time.now();
      qualityScore;
    };

    switch (readings.get(stationId)) {
      case (null) {
        let newList = List.empty<SensorReading>();
        newList.add(updatedReading);
        readings.add(stationId, newList);
      };
      case (?list) {
        let updatedList = list.clone();
        updatedList.add(updatedReading);
        readings.add(stationId, updatedList);
      };
    };

    checkForAlerts(stationId, updatedReading);
  };

  public query ({ caller }) func getLatestReading(stationId : StationId) : async ?SensorReading {
    switch (readings.get(stationId)) {
      case (?list) {
        if (list.isEmpty()) { return null };
        let array = list.toArray().sort();
        ?array[0];
      };
      case (null) { null };
    };
  };

  public query ({ caller }) func getReadingHistory(stationId : StationId, limit : Nat) : async [SensorReading] {
    switch (readings.get(stationId)) {
      case (?list) { list.toArray().sort().sliceToArray(0, limit) };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getActiveAlerts(stationId : ?StationId) : async [Alert] {
    alerts.values().toArray().filter(
      func(a) {
        not a.acknowledged and (switch (stationId) {
          case (null) { true };
          case (?id) { a.stationId == id };
        });
      }
    ).sort();
  };

  public shared ({ caller }) func acknowledgeAlert(alertId : Nat32) : async () {
    switch (alerts.get(alertId)) {
      case (?alert) {
        let updatedAlert : Alert = {
          alert with acknowledged = true
        };
        alerts.add(alertId, updatedAlert);
      };
      case (null) { Runtime.trap("Alert not found") };
    };
  };

  func calculateQualityScore(r : SensorReading) : Nat {
    var score = 0;

    if (r.ph >= 6.5 and r.ph <= 8.5) { score += 20 };
    if (r.turbidity >= 0 and r.turbidity <= 5) { score += 20 };
    if (r.temperature >= 20 and r.temperature <= 25) { score += 20 };
    if (r.dissolvedOxygen >= 6 and r.dissolvedOxygen <= 12) { score += 20 };
    if (r.tds >= 0 and r.tds <= 500) { score += 20 };

    score;
  };

  func checkForAlerts(stationId : StationId, reading : SensorReading) {
    if (reading.ph < 6.5 or reading.ph > 8.5) {
      let alert : Alert = {
        id = nextAlertId;
        stationId;
        parameter = #ph;
        severity = #warning;
        message = "pH level out of optimal range";
        acknowledged = false;
        timestamp = Time.now();
      };
      alerts.add(nextAlertId, alert);
      nextAlertId += 1;
    };

    if (reading.turbidity > 5) {
      let alert : Alert = {
        id = nextAlertId;
        stationId;
        parameter = #turbidity;
        severity = #critical;
        message = "High turbidity detected";
        acknowledged = false;
        timestamp = Time.now();
      };
      alerts.add(nextAlertId, alert);
      nextAlertId += 1;
    };

    // Add similar checks for other parameters
  };
};
